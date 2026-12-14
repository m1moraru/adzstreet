import express from 'express';
import uploadProviderMedia from '../middleware/uploadProviderMedia.js';
import {
  createProvider,
  getMyProvider,
  updateMyProvider,
  updateMyPassword,
  pauseMyProvider,
  updateMyPublicationStatus,
  verifyProviderAge,
  rejectProviderAge,
  getProvidersForAdmin,
} from '../controllers/providerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

import {
  requireAdminAuth,
  requireAdminRole,
} from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/test', (_req, res) => {
  res.json({ success: true, message: 'provider routes working' });
});

router.post('/', uploadProviderMedia, createProvider);

router.get('/me', requireAuth, getMyProvider);
router.put('/me', requireAuth, uploadProviderMedia, updateMyProvider);
router.put('/me/password', requireAuth, updateMyPassword);
router.patch('/me/pause', requireAuth, pauseMyProvider);
router.patch('/me/publication', requireAuth, updateMyPublicationStatus);

// admin
router.get('/admin/list', requireAdminAuth, requireAdminRole, getProvidersForAdmin);
router.patch('/:id/verify-age', requireAdminAuth, requireAdminRole, verifyProviderAge);
router.patch('/:id/reject-age', requireAdminAuth, requireAdminRole, rejectProviderAge);

export default router;