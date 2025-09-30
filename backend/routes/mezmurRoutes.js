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

router.post('/', authenticateToken, createMezmur);
router.put('/:id', authenticateToken, updateMezmur);
router.delete('/:id', authenticateToken, deleteMezmur);


router.get('/search', searchMezmurs);
router.get('/:id', getMezmurById);

export default router;