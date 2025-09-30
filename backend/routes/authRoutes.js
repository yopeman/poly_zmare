import express from 'express';
import * as authController from '../controllers/authController.js';

const router = express.Router();

router.post('/forgot-password', authController.forgotPassword);
router.patch('/reset-password/:token', authController.resetPassword);
router.post('/login', authController.login);
router.get('/profile', authController.protect, authController.getProfile);
router.patch('/profile', authController.protect, authController.updateProfile);
router.post('/register', authController.register);

export default router;