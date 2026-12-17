import express from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters').max(80).optional(),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_.-]{3,30}$/, 'Username must be 3-30 characters (letters, numbers, _, ., -)')
    .optional(),
  bio: z.string().trim().max(400).optional(),
  department: z.string().trim().max(80).optional(),
  semester: z.union([z.string(), z.number()]).optional(),
  privacyHideProfile: z.boolean().optional()
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(3, 'New password must be at least 3 characters')
});

router.use(authenticateToken);

// GET /api/users/dashboard — aggregate counts for the authenticated user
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

// GET /api/users/me — current user profile and privacy state
router.get('/me', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({
      id: user.id,
      userId: user.id,
      name: user.displayName,
      username: user.username || '',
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

// PUT /api/users/me — update profile details and visibility
router.put('/me', async (req, res) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    }

    const { displayName, username, bio, department, semester, privacyHideProfile } = parsed.data;
    const data = {};
    if (displayName !== undefined) data.displayName = displayName;
    if (username !== undefined) {
      const normalizedUsername = username.toLowerCase();
      const taken = await prisma.user.findFirst({
        where: { username: normalizedUsername, id: { not: req.user.id } }
      });
      if (taken) {
        return res.status(400).json({ error: 'Username is already taken' });
      }
      data.username = normalizedUsername;
    }
    if (bio !== undefined) data.bio = bio;
    if (department !== undefined) data.department = department;
    if (semester !== undefined) data.semester = String(semester);
    if (privacyHideProfile !== undefined) data.privacyHideProfile = privacyHideProfile;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data
    });

    return res.json({
      id: updated.id,
      userId: updated.id,
      name: updated.displayName,
      username: updated.username || '',
      email: updated.email,
      department: updated.department,
      semester: updated.semester,
      bio: updated.bio,
      avgRating: updated.rating,
      visibility: updated.privacyHideProfile ? 'private' : 'public'
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PUT /api/users/password — verify current password and update hash
router.put('/password', async (req, res) => {
  try {
    const parsed = updatePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!matches) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } });
    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Update password error:', err);
    return res.status(500).json({ error: 'Failed to update password' });
  }
});

export default router;
