import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { clearCache } from '../middleware/cache.js';

const router = express.Router();
const prisma = new PrismaClient();

// Enforce authentication and admin role on all /api/admin routes.
// Privacy boundary: admin endpoints intentionally exclude private student messages,
// conversations, passwords, and personal notes.
router.use(authenticateToken, requireAdmin);

// GET /api/admin/dashboard — live platform metrics
router.get('/dashboard', async (_req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      activeLoans,
      totalGroups,
      totalResources,
      pendingReports,
      flaggedResources,
      lostItems
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isVerified: true } }),
      prisma.transaction.count({
        where: { status: { in: ['approved', 'owner_confirmed_handover', 'borrower_confirmed_receipt'] } }
      }),
      prisma.studyGroup.count(),
      prisma.resource.count(),
      prisma.report.count({ where: { status: 'open' } }),
      prisma.resource.count({ where: { isFlagged: true } }),
      prisma.lostAndFound.count({ where: { status: { not: 'resolved' } } })
    ]);

    return res.json({
      totalUsers,
      activeUsers,
      activeLoans,
      overdueLoans: 0,
      totalGroups,
      totalResources,
      pendingReports,
      flaggedResources,
      lostItems
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    return res.status(500).json({ error: 'Failed to load admin metrics' });
  }
});

// GET /api/admin/users — list accounts without exposing password hashes
router.get('/users', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        displayName: true,
        email: true,
        department: true,
        role: true,
        isVerified: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(
      users.map((u) => ({
        id: u.id,
        name: u.displayName,
        email: u.email,
        department: u.department || 'General',
        role: u.role,
        status: u.isVerified ? 'active' : 'blocked',
        createdAt: u.createdAt
      }))
    );
  } catch {
    return res.status(500).json({ error: 'Failed to load users' });
  }
});

// PUT /api/admin/users/:id/block — toggle active/blocked state
router.put('/users/:id/block', async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot block your own admin account' });
    }
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ error: 'User not found' });

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { isVerified: !target.isVerified }
    });
    return res.json({ id: updated.id, status: updated.isVerified ? 'active' : 'blocked' });
  } catch {
    return res.status(500).json({ error: 'Failed to update user status' });
  }
});

// GET /api/admin/resources — list all resource listings for moderation
router.get('/resources', async (_req, res) => {
  try {
    const resources = await prisma.resource.findMany({
      include: { owner: { select: { displayName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(
      resources.map((r) => ({
        id: r.id,
        title: r.title,
        status: r.status,
        ownerName: r.owner?.displayName || 'Student',
        category: r.category,
        reportCount: r.reportCount
      }))
    );
  } catch {
    return res.status(500).json({ error: 'Failed to load resources' });
  }
});

// DELETE /api/admin/resources/:id — moderate/remove a resource listing
router.delete('/resources/:id', async (req, res) => {
  try {
    await prisma.transaction.deleteMany({ where: { resourceId: req.params.id } });
    await prisma.report.deleteMany({ where: { targetId: req.params.id } });
    await prisma.resource.delete({ where: { id: req.params.id } });
    clearCache();
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to remove resource' });
  }
});

// GET /api/admin/reports — list user reports
router.get('/reports', async (_req, res) => {
  try {
    const reports = await prisma.report.findMany({
      include: {
        reporter: { select: { displayName: true } },
        resource: { select: { title: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(
      reports.map((r) => ({
        id: r.id,
        type: r.targetType,
        status: r.status === 'open' ? 'pending' : r.status,
        description: r.reason,
        reportedName: r.resource?.title || r.targetId,
        reporterName: r.reporter?.displayName || 'Student',
        createdAt: r.createdAt
      }))
    );
  } catch {
    return res.status(500).json({ error: 'Failed to load reports' });
  }
});

// PUT /api/admin/reports/:id — update report resolution status
router.put('/reports/:id', async (req, res) => {
  try {
    const nextStatus = req.body.status === 'resolved' ? 'resolved' : 'open';
    const updated = await prisma.report.update({
      where: { id: req.params.id },
      data: { status: nextStatus }
    });
    return res.json(updated);
  } catch {
    return res.status(500).json({ error: 'Failed to update report' });
  }
});

export default router;
