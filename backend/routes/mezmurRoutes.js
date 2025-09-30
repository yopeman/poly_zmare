import express from 'express';
import {
    createMezmur,
    updateMezmur,
    deleteMezmur,
    searchMezmurs,
    getMezmurById
} from '../controllers/mezmurController.js';


import { authenticateToken } from '../controllers/authController.js';

const router = express.Router();

// Auth required routes
router.post('/', authenticateToken, createMezmur);
router.put('/:id', authenticateToken, updateMezmur);
router.delete('/:id', authenticateToken, deleteMezmur);

// Public routes (no auth required)
router.get('/search', searchMezmurs);
router.get('/:id', getMezmurById);

export default router;