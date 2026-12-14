import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { clearCache } from '../middleware/cache.js';

const prisma = new PrismaClient();

// Accepts both capacity and maxMembers from frontend create form
const createGroupSchema = z.object({
  name: z.string().trim().min(2, 'Group name must be at least 2 characters').max(100),
  courseCode: z.string().trim().max(20).optional().default('General'),
  description: z.string().trim().max(500).optional().default(''),
  capacity: z.coerce.number().int().min(2).max(100).optional(),
  maxMembers: z.coerce.number().int().min(2).max(100).optional(),
  visibility: z.enum(['public', 'private']).default('public')
});

// Formats Prisma StudyGroup records for frontend views
function formatGroup(group, userId) {
  const isCreator = group.creatorId === userId ? 1 : 0;
  const isMember = group.members.some((m) => m.userId === userId) ? 1 : 0;
  return {
    id: group.id,
    name: group.name,
    description: group.description || '',
    courseCode: group.courseCode || 'General',
    maxMembers: group.capacity,
    memberCount: group.members.length,
    visibility: group.visibility,
    isCreator,
    isMember,
    members: group.members.map((m) => ({
      id: m.user.id,
      name: m.user.displayName,
      department: m.user.department
    })),
    announcements: (group.announcements || []).map((a) => ({
      id: a.id,
      content: a.content,
      authorName: a.author?.displayName || 'Member',
      createdAt: a.createdAt
    }))
  };
}

// GET /api/groups — public list used by API health/test consumers
export const getGroups = async (req, res) => {
  try {
    const { query, courseCode } = req.query;
    const where = {};
    if (query) {
      where.OR = [
        { name: { contains: String(query) } },
        { description: { contains: String(query) } }
      ];
    }
    if (courseCode) {
      where.courseCode = { contains: String(courseCode) };
    }

    const groups = await prisma.studyGroup.findMany({
      where,
      include: {
        creator: { select: { id: true, displayName: true, email: true } },
        members: { include: { user: { select: { id: true, displayName: true, department: true } } } },
        announcements: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { author: { select: { displayName: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ groups });
  } catch (err) {
    console.error('getGroups error:', err);
    return res.status(500).json({ error: 'Failed to fetch study groups' });
  }
};

// GET /api/groups/mine — groups the current user belongs to
export const getMyGroups = async (req, res) => {
  try {
    const groups = await prisma.studyGroup.findMany({
      where: { members: { some: { userId: req.user.id } } },
      include: {
        members: { include: { user: { select: { id: true, displayName: true, department: true } } } },
        announcements: { orderBy: { createdAt: 'desc' }, include: { author: { select: { displayName: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(groups.map((g) => formatGroup(g, req.user.id)));
  } catch (err) {
    console.error('getMyGroups error:', err);
    return res.status(500).json({ error: 'Failed to fetch your study groups' });
  }
};

// GET /api/groups/discover — all public groups across accounts
export const getDiscoverGroups = async (req, res) => {
  try {
    const groups = await prisma.studyGroup.findMany({
      where: {
        OR: [{ visibility: 'public' }, { members: { some: { userId: req.user.id } } }]
      },
      include: {
        members: { include: { user: { select: { id: true, displayName: true, department: true } } } },
        announcements: { orderBy: { createdAt: 'desc' }, include: { author: { select: { displayName: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(groups.map((g) => formatGroup(g, req.user.id)));
  } catch (err) {
    console.error('getDiscoverGroups error:', err);
    return res.status(500).json({ error: 'Failed to discover study groups' });
  }
};

// GET /api/groups/:id — single group detail view
export const getGroupById = async (req, res) => {
  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: req.params.id },
      include: {
        members: { include: { user: { select: { id: true, displayName: true, department: true } } } },
        announcements: { orderBy: { createdAt: 'desc' }, include: { author: { select: { displayName: true } } } }
      }
    });
    if (!group) return res.status(404).json({ error: 'Study group not found' });
    return res.json(formatGroup(group, req.user.id));
  } catch (err) {
    console.error('getGroupById error:', err);
    return res.status(500).json({ error: 'Failed to load study group' });
  }
};

// POST /api/groups — create a new group and clear cached responses
export const createGroup = async (req, res) => {
  try {
    const parseResult = createGroupSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { name, courseCode, description, capacity, maxMembers, visibility } = parseResult.data;
    const resolvedCapacity = capacity ?? maxMembers ?? 10;

    const group = await prisma.studyGroup.create({
      data: {
        name,
        courseCode: courseCode || 'General',
        description: description || '',
        capacity: resolvedCapacity,
        visibility,
        creatorId: req.user.id,
        members: {
          create: { userId: req.user.id, role: 'creator' }
        }
      },
      include: {
        members: { include: { user: { select: { id: true, displayName: true, department: true } } } },
        announcements: { include: { author: { select: { displayName: true } } } }
      }
    });

    clearCache();
    return res.status(201).json({ message: 'Study group created', group: formatGroup(group, req.user.id) });
  } catch (err) {
    console.error('createGroup error:', err);
    return res.status(500).json({ error: 'Failed to create study group' });
  }
};

// POST /api/groups/:id/join — join an existing group
export const joinGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await prisma.studyGroup.findUnique({
      where: { id },
      include: { members: true }
    });

    if (!group) return res.status(404).json({ error: 'Study group not found' });
    if (group.members.length >= group.capacity) {
      return res.status(400).json({ error: 'Study group is at full capacity' });
    }
    if (group.members.some((m) => m.userId === req.user.id)) {
      return res.status(400).json({ error: 'Already a member of this study group' });
    }

    const membership = await prisma.groupMember.create({
      data: { groupId: id, userId: req.user.id, role: 'member' }
    });

    clearCache();
    return res.status(200).json({ message: 'Joined study group successfully', membership });
  } catch {
    return res.status(500).json({ error: 'Failed to join study group' });
  }
};

// DELETE /api/groups/:id/leave — non-creator leaves a group
export const leaveGroup = async (req, res) => {
  try {
    const group = await prisma.studyGroup.findUnique({ where: { id: req.params.id } });
    if (!group) return res.status(404).json({ error: 'Study group not found' });
    if (group.creatorId === req.user.id) {
      return res.status(400).json({ error: 'Group creator cannot leave their own group' });
    }

    await prisma.groupMember.deleteMany({
      where: { groupId: req.params.id, userId: req.user.id }
    });
    clearCache();
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to leave study group' });
  }
};

// DELETE /api/groups/:id/members/:userId — creator removes a member (ABAC)
export const removeMember = async (req, res) => {
  try {
    const group = await prisma.studyGroup.findUnique({ where: { id: req.params.id } });
    if (!group) return res.status(404).json({ error: 'Study group not found' });
    if (group.creatorId !== req.user.id) {
      return res.status(403).json({ error: 'Only the group creator can remove members' });
    }
    if (req.params.userId === group.creatorId) {
      return res.status(400).json({ error: 'Cannot remove the group creator' });
    }

    await prisma.groupMember.deleteMany({
      where: { groupId: req.params.id, userId: req.params.userId }
    });
    clearCache();
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to remove member' });
  }
};

// POST /api/groups/:id/announcements — post an announcement (members only)
export const addAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'Announcement content is required' });
    }

    const membership = await prisma.groupMember.findFirst({
      where: { groupId: id, userId: req.user.id }
    });
    if (!membership) {
      return res.status(403).json({ error: 'Must be a group member to post announcements' });
    }

    const announcement = await prisma.groupAnnouncement.create({
      data: { groupId: id, authorId: req.user.id, content: content.trim() },
      include: { author: { select: { displayName: true } } }
    });

    clearCache();
    return res.status(201).json({ message: 'Announcement posted', announcement });
  } catch {
    return res.status(500).json({ error: 'Failed to post announcement' });
  }
};
