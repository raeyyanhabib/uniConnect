import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken);

// GET /api/partners
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const accepted = await prisma.partnerRequest.findMany({
      where: {
        status: 'accepted',
        OR: [{ fromId: userId }, { toId: userId }]
      },
      include: {
        from: { select: { id: true, displayName: true, username: true, department: true, semester: true, bio: true, rating: true } },
        to: { select: { id: true, displayName: true, username: true, department: true, semester: true, bio: true, rating: true } }
      }
    });

    const partners = accepted.map((r) => {
      const other = r.fromId === userId ? r.to : r.from;
      return {
        id: other.id,
        userId: other.id,
        name: other.displayName,
        username: other.username || '',
        department: other.department,
        semester: other.semester,
        bio: other.bio || 'UniConnect student',
        averageRating: other.rating,
        status: 'active'
      };
    });

    return res.json(partners);
  } catch (err) {
    console.error('Fetch partners error:', err);
    return res.status(500).json({ error: 'Failed to load partners' });
  }
});

// GET /api/partners/search — omits personal email so students do not expose personal contact details
router.get('/search', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        id: { not: req.user.id },
        role: 'student'
      },
      select: {
        id: true,
        displayName: true,
        username: true,
        department: true,
        semester: true,
        bio: true,
        rating: true
      }
    });

    return res.json(
      users.map((u) => ({
        id: u.id,
        userId: u.id,
        name: u.displayName,
        username: u.username || '',
        department: u.department,
        semester: u.semester,
        bio: u.bio || 'UniConnect student',
        averageRating: u.rating,
        status: 'active'
      }))
    );
  } catch (err) {
    console.error('Search partners error:', err);
    return res.status(500).json({ error: 'Failed to search partners' });
  }
});

// GET /api/partners/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = await prisma.partnerRequest.findMany({
      where: {
        toId: req.user.id,
        status: 'pending'
      },
      include: {
        from: { select: { id: true, displayName: true, department: true, semester: true, rating: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(
      requests.map((r) => ({
        id: r.id,
        fromId: r.fromId,
        fromName: r.from.displayName,
        fromDept: r.from.department,
        fromSemester: r.from.semester,
        avgRating: r.from.rating,
        createdAt: r.createdAt
      }))
    );
  } catch (err) {
    console.error('Fetch partner requests error:', err);
    return res.status(500).json({ error: 'Failed to fetch partner requests' });
  }
});

// POST /api/partners/requests
router.post('/requests', async (req, res) => {
  try {
    const { toId } = req.body;
    if (!toId || toId === req.user.id) {
      return res.status(400).json({ error: 'Valid target user ID required' });
    }

    const existing = await prisma.partnerRequest.findFirst({
      where: {
        OR: [
          { fromId: req.user.id, toId },
          { fromId: toId, toId: req.user.id }
        ]
      }
    });
    if (existing) {
      return res.status(400).json({ error: 'Partner request already exists' });
    }

    const created = await prisma.partnerRequest.create({
      data: {
        fromId: req.user.id,
        toId,
        status: 'pending'
      }
    });

    await prisma.notification.create({
      data: {
        userId: toId,
        type: 'partner',
        message: `${req.user.displayName || 'A student'} sent you a study partner request`,
        referenceId: created.id,
        isRead: false
      }
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error('Create partner request error:', err);
    return res.status(500).json({ error: 'Failed to send partner request' });
  }
});

// PUT /api/partners/requests/:id
router.put('/requests/:id', async (req, res) => {
  try {
    const { action } = req.body;
    const status = action === 'accept' ? 'accepted' : 'declined';
    const updated = await prisma.partnerRequest.update({
      where: { id: req.params.id },
      data: { status }
    });
    return res.json(updated);
  } catch (err) {
    console.error('Update partner request error:', err);
    return res.status(500).json({ error: 'Failed to update partner request' });
  }
});

// DELETE /api/partners/:partnerId
router.delete('/:partnerId', async (req, res) => {
  try {
    const userId = req.user.id;
    const partnerId = req.params.partnerId;
    await prisma.partnerRequest.deleteMany({
      where: {
        status: 'accepted',
        OR: [
          { fromId: userId, toId: partnerId },
          { fromId: partnerId, toId: userId }
        ]
      }
    });
    return res.json({ success: true });
  } catch (err) {
    console.error('Remove partner error:', err);
    return res.status(500).json({ error: 'Failed to remove partner' });
  }
});

export default router;
