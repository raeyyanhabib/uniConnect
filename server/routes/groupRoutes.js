import express from 'express';
import {
  getGroups,
  getMyGroups,
  getDiscoverGroups,
  getGroupById,
  createGroup,
  joinGroup,
  leaveGroup,
  removeMember,
  addAnnouncement
} from '../controllers/groupController.js';
import { authenticateToken } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';

const router = express.Router();

router.get('/', cacheMiddleware(30), getGroups);
router.get('/mine', authenticateToken, getMyGroups);
router.get('/discover', authenticateToken, getDiscoverGroups);
router.get('/:id', authenticateToken, getGroupById);
router.post('/', authenticateToken, createGroup);
router.post('/:id/join', authenticateToken, joinGroup);
router.delete('/:id/leave', authenticateToken, leaveGroup);
router.delete('/:id/members/:userId', authenticateToken, removeMember);
router.post('/:id/announcements', authenticateToken, addAnnouncement);

export default router;
