import express from 'express';
import * as authController from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authController.login);
router.post('/register', protect, authController.register);

router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);

router.post('/forgot-password', authController.forgotPassword);
router.patch('/reset-password/:token', authController.resetPassword);

router.delete('/delete/me', protect, authController.deleteMyAccount);
router.delete('/delete/:id', protect, authController.deleteAdmin);

export default router;