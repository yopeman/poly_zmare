import express from 'express';
const router = express.Router();

router.get('/reset-password/:token', (req, res) => {
    const { token } = req.params;
    res.render('reset-password', { token });
});

export default router;
