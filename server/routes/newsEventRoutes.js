import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

const createNewsEventSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  societyName: z.string().trim().min(2, 'Society or source name is required').max(100),
  type: z.enum(['news', 'event']).default('event'),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  eventTimings: z.string().trim().max(120).optional().default(''),
  venue: z.string().trim().max(120).optional().default(''),
  proofNote: z.string().trim().max(500).optional().default('')
});

function formatNewsEvent(item, includeProof = false) {
  return {
    id: item.id,
    title: item.title,
    societyName: item.societyName,
    type: item.type,
    description: item.description,
    eventTimings: item.eventTimings || '',
    venue: item.venue || '',
    status: item.status,
    submittedBy: item.submittedBy?.displayName || 'Member',
    submittedByUsername: item.submittedBy?.username || '',
    ...(includeProof ? { proofNote: item.proofNote || '' } : {}),
    createdAt: item.createdAt
  };
}

async function notifyAllStudents(message, referenceId) {
  const students = await prisma.user.findMany({
    where: { role: 'student' },
    select: { id: true }
  });
  if (students.length === 0) return;
  await prisma.notification.createMany({
    data: students.map((s) => ({
      userId: s.id,
      type: 'group',
      message,
      referenceId,
      isRead: false
    }))
  });
}

router.use(authenticateToken);

// GET /api/news-events — all published university news and society events
router.get('/', async (_req, res) => {
  try {
    const items = await prisma.campusNewsEvent.findMany({
      where: { status: 'published' },
      include: { submittedBy: { select: { displayName: true, username: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(items.map((item) => formatNewsEvent(item, false)));
  } catch (err) {
    console.error('Fetch news/events error:', err);
    return res.status(500).json({ error: 'Failed to load university news and events' });
  }
});

// GET /api/news-events/mine — current user's society event submissions
router.get('/mine', async (req, res) => {
  try {
    const items = await prisma.campusNewsEvent.findMany({
      where: { submittedById: req.user.id },
      include: { submittedBy: { select: { displayName: true, username: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(items.map((item) => formatNewsEvent(item, true)));
  } catch {
    return res.status(500).json({ error: 'Failed to load your submissions' });
  }
});

// POST /api/news-events — admins publish directly; society presidents submit with verification proof
router.post('/', async (req, res) => {
  try {
    const parsed = createNewsEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors
      });
    }

    const { title, societyName, type, description, eventTimings, venue, proofNote } = parsed.data;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && proofNote.trim().length < 5) {
      return res.status(400).json({
        error: 'Society president verification proof is required (minimum 5 characters).'
      });
    }

    const created = await prisma.campusNewsEvent.create({
      data: {
        title,
        societyName,
        type,
        description,
        eventTimings: eventTimings || null,
        venue: venue || null,
        proofNote: proofNote || (isAdmin ? 'Published directly by Campus Admin' : ''),
        status: isAdmin ? 'published' : 'pending',
        submittedById: req.user.id
      },
      include: { submittedBy: { select: { displayName: true, username: true } } }
    });

    if (isAdmin) {
      await notifyAllStudents(`${societyName}: ${title}`, created.id);
    }

    return res.status(201).json({
      message: isAdmin ? 'News and event published to all students.' : 'Submitted for admin proof review.',
      item: formatNewsEvent(created, true)
    });
  } catch (err) {
    console.error('Create news/event error:', err);
    return res.status(500).json({ error: 'Failed to submit university news or event' });
  }
});

// GET /api/news-events/pending — admin moderation queue with president proof
router.get('/pending', requireAdmin, async (_req, res) => {
  try {
    const items = await prisma.campusNewsEvent.findMany({
      where: { status: 'pending' },
      include: { submittedBy: { select: { displayName: true, username: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(items.map((item) => formatNewsEvent(item, true)));
  } catch {
    return res.status(500).json({ error: 'Failed to load pending news/events' });
  }
});

// PUT /api/news-events/:id/review — admin approves (publishes across campus) or rejects submission
router.put('/:id/review', requireAdmin, async (req, res) => {
  try {
    const item = await prisma.campusNewsEvent.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: 'Submission not found' });

    const { action } = req.body;
    const nextStatus = action === 'approve' ? 'published' : 'rejected';

    const updated = await prisma.campusNewsEvent.update({
      where: { id: item.id },
      data: { status: nextStatus },
      include: { submittedBy: { select: { displayName: true, username: true } } }
    });

    if (nextStatus === 'published') {
      await notifyAllStudents(`${item.societyName}: ${item.title}`, item.id);
    } else {
      await prisma.notification.create({
        data: {
          userId: item.submittedById,
          type: 'group',
          message: `Your society submission "${item.title}" was rejected by Campus Admin`,
          referenceId: item.id,
          isRead: false
        }
      });
    }

    return res.json({ item: formatNewsEvent(updated, true) });
  } catch {
    return res.status(500).json({ error: 'Failed to review submission' });
  }
});

export default router;
