import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { clearCache } from '../middleware/cache.js';

const prisma = new PrismaClient();

// Normalizes category casing (e.g. "Book" -> "book") to match Prisma enum
const createResourceSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  description: z.string().trim().max(600).optional().default(''),
  category: z.preprocess(
    (v) => (typeof v === 'string' ? v.toLowerCase() : v),
    z.enum(['book', 'equipment', 'notes', 'other']).default('book')
  )
});

// Formats a Prisma Resource for frontend cards and tables
function formatResource(r) {
  const categoryLabel = r.category.charAt(0).toUpperCase() + r.category.slice(1);
  return {
    id: r.id,
    resourceId: r.id,
    title: r.title,
    description: r.description || '',
    category: categoryLabel,
    status: r.status,
    ownerId: r.ownerId,
    ownerName: r.owner?.username ? `${r.owner.displayName} (@${r.owner.username})` : r.owner?.displayName || 'Student',
    reportCount: r.reportCount
  };
}

// GET /api/resources — browse all non-paused listings across all accounts
export const getResources = async (req, res) => {
  try {
    const { category, search, q } = req.query;
    const where = { status: { not: 'paused' } };

    if (category && String(category).toLowerCase() !== 'all') {
      where.category = String(category).toLowerCase();
    }

    const searchTerm = q || search;
    if (searchTerm) {
      where.OR = [
        { title: { contains: String(searchTerm) } },
        { description: { contains: String(searchTerm) } }
      ];
    }

    const resources = await prisma.resource.findMany({
      where,
      include: { owner: { select: { id: true, displayName: true, username: true } } },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json(resources.map(formatResource));
  } catch (err) {
    console.error('getResources error:', err);
    return res.status(500).json({ error: 'Failed to fetch resources' });
  }
};

// GET /api/resources/mine — listings owned by the current user
export const getMyResources = async (req, res) => {
  try {
    const resources = await prisma.resource.findMany({
      where: { ownerId: req.user.id },
      include: { owner: { select: { id: true, displayName: true, username: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(resources.map(formatResource));
  } catch (err) {
    console.error('getMyResources error:', err);
    return res.status(500).json({ error: 'Failed to fetch your resources' });
  }
};

// POST /api/resources — create a new listing and clear cache
export const createResource = async (req, res) => {
  try {
    const parseResult = createResourceSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { title, description, category } = parseResult.data;

    const resource = await prisma.resource.create({
      data: {
        title,
        description: description || '',
        category,
        ownerId: req.user.id
      },
      include: { owner: { select: { id: true, displayName: true } } }
    });

    clearCache();
    return res.status(201).json({ message: 'Resource listed successfully', resource: formatResource(resource) });
  } catch (err) {
    console.error('createResource error:', err);
    return res.status(500).json({ error: 'Failed to create resource listing' });
  }
};

// PATCH /api/resources/:id/toggle — owner pauses or resumes their listing (ABAC)
export const toggleResourceStatus = async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: req.params.id } });
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    if (resource.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the owner can update this listing' });
    }

    const nextStatus = resource.status === 'paused' ? 'available' : 'paused';
    const updated = await prisma.resource.update({
      where: { id: req.params.id },
      data: { status: nextStatus }
    });
    clearCache();
    return res.json(updated);
  } catch {
    return res.status(500).json({ error: 'Failed to toggle resource status' });
  }
};

// DELETE /api/resources/:id — owner or admin removes a resource listing (ABAC)
export const deleteResource = async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: req.params.id } });
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    if (resource.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this listing' });
    }

    await prisma.transaction.deleteMany({ where: { resourceId: req.params.id } });
    await prisma.report.deleteMany({ where: { targetId: req.params.id } });
    await prisma.resource.delete({ where: { id: req.params.id } });
    clearCache();
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete resource' });
  }
};

// POST /api/resources/:id/borrow — submit a borrow request and notify owner
export const requestBorrow = async (req, res) => {
  try {
    const { id } = req.params;
    const resource = await prisma.resource.findUnique({ where: { id } });

    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    if (resource.ownerId === req.user.id) {
      return res.status(400).json({ error: 'Cannot borrow your own resource' });
    }
    if (resource.status !== 'available') {
      return res.status(400).json({ error: 'Resource is currently not available' });
    }

    const transaction = await prisma.transaction.create({
      data: {
        resourceId: id,
        ownerId: resource.ownerId,
        borrowerId: req.user.id,
        status: 'pending_approval'
      }
    });

    await prisma.notification.create({
      data: {
        userId: resource.ownerId,
        type: 'borrow',
        message: `${req.user.displayName || 'A student'} requested to borrow "${resource.title}"`,
        referenceId: transaction.id,
        isRead: false
      }
    });

    clearCache();
    return res.status(201).json({ message: 'Borrow request submitted', transaction });
  } catch {
    return res.status(500).json({ error: 'Failed to request resource borrow' });
  }
};

// GET /api/resources/borrow-requests — incoming borrow requests for owner
export const getBorrowRequests = async (req, res) => {
  try {
    const txns = await prisma.transaction.findMany({
      where: { ownerId: req.user.id },
      include: {
        resource: { select: { title: true } },
        borrower: { select: { displayName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(
      txns.map((t) => ({
        id: t.id,
        resourceTitle: t.resource.title,
        requesterName: t.borrower.displayName,
        duration: 7,
        status: t.status === 'pending_approval' ? 'pending' : t.status,
        createdAt: t.createdAt
      }))
    );
  } catch {
    return res.status(500).json({ error: 'Failed to load borrow requests' });
  }
};

// PUT /api/resources/borrow-requests/:id — owner approves or rejects a request (ABAC)
export const handleBorrowRequest = async (req, res) => {
  try {
    const txn = await prisma.transaction.findUnique({
      where: { id: req.params.id },
      include: { resource: true }
    });
    if (!txn) return res.status(404).json({ error: 'Borrow request not found' });
    if (txn.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the resource owner can manage this request' });
    }

    const { action } = req.body;
    const status = action === 'approve' ? 'approved' : 'rejected';

    await prisma.transaction.update({ where: { id: txn.id }, data: { status } });
    if (status === 'approved') {
      await prisma.resource.update({ where: { id: txn.resourceId }, data: { status: 'borrowed' } });
    }

    await prisma.notification.create({
      data: {
        userId: txn.borrowerId,
        type: 'borrow',
        message: `Your borrow request for "${txn.resource.title}" was ${status}`,
        referenceId: txn.id,
        isRead: false
      }
    });

    clearCache();
    return res.json({ success: true, status });
  } catch {
    return res.status(500).json({ error: 'Failed to update borrow request' });
  }
};

// GET /api/resources/history — lending/borrowing history for the current user
export const getLendingHistory = async (req, res) => {
  try {
    const txns = await prisma.transaction.findMany({
      where: { OR: [{ ownerId: req.user.id }, { borrowerId: req.user.id }] },
      include: {
        resource: { select: { title: true } },
        borrower: { select: { displayName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(
      txns.map((t) => ({
        id: t.id,
        resourceTitle: t.resource.title,
        borrowerName: t.borrower.displayName,
        ownerId: t.ownerId,
        startDate: t.createdAt,
        returnDate: t.returnDate,
        status: t.status === 'approved' ? 'active' : t.status === 'completed' ? 'returned' : t.status
      }))
    );
  } catch {
    return res.status(500).json({ error: 'Failed to load lending history' });
  }
};

// PUT /api/resources/transactions/:id/return — owner marks an item returned (ABAC)
export const markTransactionReturned = async (req, res) => {
  try {
    const txn = await prisma.transaction.findUnique({ where: { id: req.params.id } });
    if (!txn) return res.status(404).json({ error: 'Transaction not found' });
    if (txn.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the resource owner can mark items returned' });
    }

    await prisma.transaction.update({
      where: { id: txn.id },
      data: { status: 'completed', returnDate: new Date() }
    });
    await prisma.resource.update({
      where: { id: txn.resourceId },
      data: { status: 'available' }
    });

    clearCache();
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to mark transaction returned' });
  }
};
