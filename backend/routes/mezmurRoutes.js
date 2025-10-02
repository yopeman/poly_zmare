import express from "express";
import {
  createMezmur,
  updateMezmur,
  deleteMezmur,
  getMezmurById,
  searchMezmurs
} from "../controllers/mezmurController.js";
// import { protect } from "../middlewares/authMiddleware.js";
import uploader from "../utils/uploader.js"; 

const router = express.Router();

router.post(
  "/",
  // protect,
  uploader.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  createMezmur
);

router.put(
  "/:id",
  // protect,
  uploader.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  updateMezmur
);

router.delete("/:id",
  //  protect,
   deleteMezmur);

router.get("/", searchMezmurs);
router.get("/:id", getMezmurById);

export default router;
