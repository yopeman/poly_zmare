// import express from 'express';
// import * as authController from '../controllers/authController.js';
// import protect from '../middleware/authMiddleware.js';

// const router = express.Router();

// router.post('/login', authController.login);
// router.post('/register', protect, authController.register);

// router.get('/profile', protect, authController.getProfile);
// router.put('/profile', protect, authController.updateProfile);

// router.post('/forgot-password', authController.forgotPassword);
// router.patch('/reset-password/:token', authController.resetPassword);
// router.get('/admins', protect, authController.getAllAdmins);
// router.delete('/delete/:id', protect, authController.deleteAdmin);
// router.get("/reset-password", (req, res) => {
//     const token = req.query.token || ""; // get token from query
//     res.render("reset-password", { token }); // renders your EJS file
// });




// router.delete('/delete/me', protect, authController.deleteMyAccount);
// export default router;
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

router.get('/admins', protect, authController.getAllAdmins);
router.delete('/delete/me', protect, authController.deleteMyAccount);

router.delete('/delete/:id', protect, authController.deleteAdmin);

router.get("/reset-password", (req, res) => {
    const token = req.query.token || "";
    res.render("reset-password", { token });
});


export default router;
