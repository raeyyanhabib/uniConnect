import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

const createLostFoundSchema = z.object({
  type: z.enum(['Lost', 'Found']).default('Lost'),
  description: z.string().trim().min(2, 'Description is required').max(500),
  location: z.string().trim().min(2, 'Location is required').max(150)
});

router.use(authenticateToken);

// GET /api/lost-found — list all lost & found posts across campus
router.get('/', async (_req, res) => {
  try {
    const items = await prisma.lostAndFound.findMany({
      include: { reporter: { select: { displayName: true } } },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(
      items.map((item) => ({
        id: item.id,
        type: item.status === 'found' ? 'Found' : 'Lost',
        description: item.description || item.itemName,
        location: item.location || 'Campus',
        status: item.status === 'resolved' ? 'resolved' : 'open',
        reporterId: item.reporterId,
        reporterName: item.reporter?.displayName || 'Student',
        createdAt: item.createdAt
      }))
    );
  } catch (err) {
    console.error('Fetch lost-found error:', err);
    return res.status(500).json({ error: 'Failed to fetch lost and found items' });
  }
});

// POST /api/lost-found — report a lost or found item
router.post('/', async (req, res) => {
  try {
    const parsed = createLostFoundSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    }

    const { type, description, location } = parsed.data;
    const item = await prisma.lostAndFound.create({
      data: {
        reporterId: req.user.id,
        itemName: description.slice(0, 60),
        description,
        location,
        status: type === 'Found' ? 'found' : 'lost'
      }
    });

    return res.status(201).json(item);
  } catch (err) {
    console.error('Create lost-found error:', err);
    return res.status(500).json({ error: 'Failed to submit item report' });
  }
});

// PUT /api/lost-found/:id/resolve — reporter or admin marks an item resolved (ABAC)
router.put('/:id/resolve', async (req, res) => {
  try {
    const item = await prisma.lostAndFound.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (item.reporterId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the reporter or an admin can resolve this item' });
    }

    const updated = await prisma.lostAndFound.update({
      where: { id: req.params.id },
      data: { status: 'resolved' }
    });
    return res.json(updated);
  } catch (err) {
    console.error('Resolve lost-found error:', err);
    return res.status(500).json({ error: 'Failed to resolve item' });
  }
});

export default router;
