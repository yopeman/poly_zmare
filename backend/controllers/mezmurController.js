import Mezmurs from "../models/mezmurs.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";

export const createMezmur = async (req, res) => {
  try {
    const { title, zemary, poemContent } = req.body;
    if (!title || !zemary) {
      return res.status(400).json({
        success: false,
        error: "ValidationError",
        message: "title and zemary are required",
        data: null,
      });
    }

    if (!req.files?.audio) {
      return res.status(400).json({
        success: false,
        error: "ValidationError",
        message: "Audio is required",
        data: null,
      });
    }

    let poemType = req.files?.image ? "image" : "markdown";

    if (poemType === "markdown" && !poemContent) {
      return res.status(400).json({
        success: false,
        error: "ValidationError",
        message: "poemContent is required when poemType is 'markdown'",
        data: null,
      });
    }

    if (poemType === "image" && !req.files?.image) {
      return res.status(400).json({
        success: false,
        error: "ValidationError",
        message: "Image is required when poemType is 'image'",
        data: null,
      });
    }

    const mezmur = await Mezmurs.create({
      title,
      zemary,
      poemType,
      poemContent: poemType === "markdown" ? poemContent : req.files?.image[0].path,
      imagePublicKey: poemType === "markdown" ? null : req.files?.image[0].filename,
      audioUrl: req.files?.audio[0].path,
      audioPublicKey: req.files?.audio[0].filename,
    });

    return res.status(201).json({
      success: true,
      message: "Mezmur created successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error creating mezmur:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to create mezmur",
      data: null,
    });
  }
};

export const updateMezmur = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid mezmur ID" });
    }

    const mezmur = await Mezmurs.findById(id);
    if (!mezmur) {
      return res.status(404).json({ success: false, message: "Mezmur not found" });
    }

    const { title, zemary, poemContent } = req.body;
    let poemType = mezmur.poemType; // keep old type by default

    // update text fields
    if (title) mezmur.title = title;
    if (zemary) mezmur.zemary = zemary;

    // Handle poem type update
    if (req.files?.image) {
      // delete old image if exists
      if (mezmur.imagePublicKey) {
        await cloudinary.uploader.destroy(mezmur.imagePublicKey);
      }

      mezmur.poemType = "image";
      mezmur.poemContent = req.files.image[0].path;
      mezmur.imagePublicKey = req.files.image[0].filename;
    } else if (poemContent) {
      mezmur.poemType = "markdown";
      mezmur.poemContent = poemContent;
      mezmur.imagePublicKey = null;
    }

    // Handle audio update
    if (req.files?.audio) {
      // delete old audio
      if (mezmur.audioPublicKey) {
        await cloudinary.uploader.destroy(mezmur.audioPublicKey, { resource_type: "video" });
      }

      mezmur.audioUrl = req.files.audio[0].path;
      mezmur.audioPublicKey = req.files.audio[0].filename;
    }

    await mezmur.save();

    return res.status(200).json({
      success: true,
      message: "Mezmur updated successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error updating mezmur:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update mezmur",
      error: error.message,
    });
  }
};

export const deleteMezmur = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid mezmur ID" });
    }

    const mezmur = await Mezmurs.findById(id);
    if (!mezmur) {
      return res.status(404).json({ success: false, message: "Mezmur not found" });
    }

    // Delete files from Cloudinary
    if (mezmur.imagePublicKey) {
      await cloudinary.uploader.destroy(mezmur.imagePublicKey);
    }
    if (mezmur.audioPublicKey) {
      await cloudinary.uploader.destroy(mezmur.audioPublicKey, { resource_type: "video" });
    }

    await mezmur.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Mezmur deleted successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error deleting mezmur:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete mezmur",
      error: error.message,
    });
  }
};

///// Test the search update if needs

export const getMezmurById = async (req, res) => {
  try {
    const { id } = req.params;
    const mezmur = await Mezmurs.findByIdAndUpdate(id, { $inc: { searchCount: 1 } }, { new: true });

    if (!mezmur) {
      return res.status(404).json({
        success: false,
        error: "NotFound",
        message: "Mezmur not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Mezmur fetched successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error fetching mezmur:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to fetch mezmur",
      data: null,
    });
  }
};

export const searchMezmurs = async (req, res) => {
  try {
    let { query = "", limit = 10, page = 1 } = req.query;
    limit = parseInt(limit);
    page = parseInt(page);
    const offset = (page - 1) * limit;

    const searchQuery = query ? {
        $or: [
          { title: new RegExp(query, "i") },
          { zemary: new RegExp(query, "i") },
          { poemContent: new RegExp(query, "i") },
        ],
      } : {};

    const mezmurs = await Mezmurs.find(searchQuery).sort({searchCount: -1}).skip(offset).limit(limit);
    if (!mezmurs.length) {
      return res.status(404).json({
        success: false,
        error: "NotFound",
        message: "Mezmurs not found",
        data: null,
      });
    }

    if (query.trim()) {
      await Mezmurs.updateMany(searchQuery, { $inc: { searchCount: 1 } }); 
    }

    return res.status(200).json({
      success: true,
      message: "Mezmurs fetched successfully",
      data: mezmurs,
    });
  } catch (error) {
    console.error("Error searching mezmurs:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to fetch mezmurs",
      data: null,
    });
  }
};

export const getSavedMezmurs = async (req, res) => {
  try {
    const { ids } = req.query;

    if (typeof ids !== 'string' || !ids) {
      return res.status(404).json({
        success: false,
        message: "Invalid or empty ID string provided",
        data: null,
      });
    }

    const idArray = ids
      .split(",")
      .map((id) => id.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (idArray.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid IDs provided",
        data: null,
      });
    }

    const searchQuery = { _id: { $in: idArray } };
    const mezmurs = await Mezmurs.find(searchQuery);
    await Mezmurs.updateMany(searchQuery, { $inc: { searchCount: 1 } });

    return res.status(200).json({
      success: true,
      message: "Mezmurs fetched successfully",
      data: mezmurs,
    });
  } catch (error) {
    console.error("Error fetching mezmurs by IDs:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to fetch mezmurs",
      data: null,
    });
  }
};