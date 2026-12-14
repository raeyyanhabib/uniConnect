import express from 'express';
import {
  getResources,
  getMyResources,
  createResource,
  toggleResourceStatus,
  deleteResource,
  requestBorrow,
  getBorrowRequests,
  handleBorrowRequest,
  getLendingHistory,
  markTransactionReturned
} from '../controllers/resourceController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getResources);
router.get('/mine', authenticateToken, getMyResources);
router.get('/borrow-requests', authenticateToken, getBorrowRequests);
router.put('/borrow-requests/:id', authenticateToken, handleBorrowRequest);
router.get('/history', authenticateToken, getLendingHistory);
router.put('/transactions/:id/return', authenticateToken, markTransactionReturned);
router.post('/', authenticateToken, createResource);
router.patch('/:id/toggle', authenticateToken, toggleResourceStatus);
router.delete('/:id', authenticateToken, deleteResource);
router.post('/:id/borrow', authenticateToken, requestBorrow);

export default router;
