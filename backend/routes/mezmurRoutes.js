import express from "express";
import {
  createMezmur,
  updateMezmur,
  deleteMezmur,
  getMezmurById,
  searchMezmurs,
  getSavedMezmurs,
  downloadMezmurById
} from "../controllers/mezmurController.js";
import protect from '../middleware/authMiddleware.js';
import uploader from "../utils/uploader.js"; 

const router = express.Router();

router.post(
  "/",
  protect,
  uploader.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  createMezmur
);

router.put(
  "/:id",
  protect,
  uploader.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  updateMezmur
);

router.delete("/:id",
   protect,
   deleteMezmur);

router.get("/", searchMezmurs);
router.get("/saved", getSavedMezmurs);
router.get("/:id", getMezmurById);
router.get("/:id/download", downloadMezmurById);

export default router;