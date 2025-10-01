import express from "express";
const router = express.Router();

router.get("/reset-password/:token", (req, res) => {
    const token = req.params.token;
    res.render("reset-password", { token }); // pass token to EJS
});

export default router;
