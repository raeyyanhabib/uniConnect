import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken);

// GET /api/users/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user.id;
    const [partners, groups, resources, loans] = await Promise.all([
      prisma.partnerRequest.count({
        where: { status: 'accepted', OR: [{ fromId: userId }, { toId: userId }] }
      }),
      prisma.groupMember.count({ where: { userId } }),
      prisma.resource.count({ where: { ownerId: userId } }),
      prisma.transaction.count({
        where: { borrowerId: userId, status: { in: ['approved', 'owner_confirmed_handover', 'borrower_confirmed_receipt'] } }
      })
    ]);

    return res.json({ stats: { partners, groups, resources, loans } });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
});

// GET /api/users/me
router.get('/me', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({
      id: user.id,
      userId: user.id,
      name: user.displayName,
      email: user.email,
      department: user.department,
      semester: user.semester,
      bio: user.bio,
      avgRating: user.rating,
      showEmail: 0,
      showDept: 1,
      showSemester: 1,
      showRating: 1,
      allowRequests: 1,
      visibility: user.privacyHideProfile ? 'private' : 'public'
    });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ error: 'Failed to load user profile' });
  }
});

export default router;
