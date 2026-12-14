import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken);

// Privacy guardrail: campus administrators cannot access or read private student messages
router.use((req, res, next) => {
  if (req.user?.role === 'admin') {
    return res.status(403).json({ error: 'Administrators cannot access private student messages.' });
  }
  next();
});

// GET /api/messages/unread-count
router.get('/unread-count', async (req, res) => {
  try {
    const userId = req.user.id;
    const unreadCount = await prisma.message.count({
      where: {
        isRead: false,
        senderId: { not: userId },
        conversation: {
          OR: [{ user1Id: userId }, { user2Id: userId }]
        }
      }
    });
    return res.json({ unreadCount });
  } catch (err) {
    console.error('Unread messages count error:', err);
    return res.status(500).json({ error: 'Failed to count unread messages' });
  }
});

// GET /api/messages
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }]
      },
      include: {
        user1: { select: { id: true, displayName: true } },
        user2: { select: { id: true, displayName: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: { lastMessageAt: 'desc' }
    });

    const unreadByConv = await prisma.message.groupBy({
      by: ['conversationId'],
      where: {
        isRead: false,
        senderId: { not: userId },
        conversationId: { in: conversations.map((c) => c.id) }
      },
      _count: { id: true }
    });
    const unreadMap = Object.fromEntries(unreadByConv.map((u) => [u.conversationId, u._count.id]));

    const result = conversations.map((c) => {
      const other = c.user1Id === userId ? c.user2 : c.user1;
      const last = c.messages[0];
      return {
        id: c.id,
        participantId: other.id,
        participantName: other.displayName,
        lastMessage: last?.content || '',
        lastMessageTime: last?.createdAt || c.lastMessageAt,
        unreadCount: unreadMap[c.id] || 0,
        createdAt: c.lastMessageAt
      };
    });

    return res.json(result);
  } catch (err) {
    console.error('Fetch conversations error:', err);
    return res.status(500).json({ error: 'Failed to load conversations' });
  }
});

// GET /api/messages/:id/messages
router.get('/:id/messages', async (req, res) => {
  try {
    const userId = req.user.id;
    const conversationId = req.params.id;

    const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conv || (conv.user1Id !== userId && conv.user2Id !== userId)) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Mark incoming unread messages as read when conversation is opened
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false
      },
      data: { isRead: true }
    });

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    });

    return res.json(
      messages.map((m) => ({
        id: m.id,
        text: m.content,
        sentAt: m.createdAt,
        mine: m.senderId === userId ? 1 : 0,
        isRead: m.isRead
      }))
    );
  } catch (err) {
    console.error('Fetch messages error:', err);
    return res.status(500).json({ error: 'Failed to load messages' });
  }
});

// POST /api/messages/send
router.post('/send', async (req, res) => {
  try {
    const userId = req.user.id;
    const { conversationId, toUserId, text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Message text is required' });
    }

    let targetConvId = conversationId;
    let recipientId = toUserId;

    if (!targetConvId) {
      if (!toUserId) {
        return res.status(400).json({ error: 'conversationId or toUserId is required' });
      }
      let existing = await prisma.conversation.findFirst({
        where: {
          OR: [
            { user1Id: userId, user2Id: toUserId },
            { user1Id: toUserId, user2Id: userId }
          ]
        }
      });
      if (!existing) {
        existing = await prisma.conversation.create({
          data: { user1Id: userId, user2Id: toUserId }
        });
      }
      targetConvId = existing.id;
    } else {
      const conv = await prisma.conversation.findUnique({ where: { id: targetConvId } });
      if (!conv || (conv.user1Id !== userId && conv.user2Id !== userId)) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
      recipientId = conv.user1Id === userId ? conv.user2Id : conv.user1Id;
    }

    const message = await prisma.message.create({
      data: {
        conversationId: targetConvId,
        senderId: userId,
        content: text.trim(),
        isRead: false
      }
    });

    await prisma.conversation.update({
      where: { id: targetConvId },
      data: { lastMessageAt: new Date() }
    });

    if (recipientId && recipientId !== userId) {
      await prisma.notification.create({
        data: {
          userId: recipientId,
          type: 'message',
          message: `New message from ${req.user.displayName || 'a classmate'}`,
          referenceId: targetConvId,
          isRead: false
        }
      });
    }

    return res.status(201).json({ conversationId: targetConvId, messageId: message.id });
  } catch (err) {
    console.error('Send message error:', err);
    return res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
