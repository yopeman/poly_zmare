import Mezmurs from "../models/mezmurs.js";
import cloudinary from "../config/cloudinery.js";
import streamifier from "streamifier";

const uploadToCloudinary = (fileBuffer, folder, resourceType = "auto") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

export const createMezmur = async (req, res) => {
  try {
    const { title, zemary, poemType, poemContent } = req.body;

    // Basic validation
    if (!title || !zemary || !poemType) {
      return res.status(400).json({
        success: false,
        error: "ValidationError",
        message: "title, zemary, and poemType are required",
        data: null,
      });
    }

    // Poem-specific validation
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

    let imagePublicKey = null;
    if (req.files?.image && poemType === "image") {
      const uploadRes = await uploadToCloudinary(req.files.image[0].buffer, "mezmur/images");
      imagePublicKey = uploadRes.public_id;

      if (!poemContent) {
        req.body.poemContent = uploadRes.secure_url;
      }
    }

    let audioPublicKey = null;
    let audioUrl = null;
    if (req.files?.audio) {
      const uploadRes = await uploadToCloudinary(req.files.audio[0].buffer, "mezmur/audio", "auto");
      audioPublicKey = uploadRes.public_id;
      audioUrl = uploadRes.secure_url;
    }

    const mezmur = await Mezmurs.create({
      title,
      zemary,
      poemType,
      poemContent: req.body.poemContent,
      imagePublicKey,
      audioPublicKey,
      audioUrl,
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
    const updateData = { ...req.body };

    if (req.files?.image) {
      const uploadRes = await uploadToCloudinary(req.files.image[0].buffer, "mezmur/images");
      updateData.imagePublicKey = uploadRes.public_id;

      if (!updateData.poemContent) {
        updateData.poemContent = uploadRes.secure_url;
      }
    }

    if (req.files?.audio) {
      const uploadRes = await uploadToCloudinary(req.files.audio[0].buffer, "mezmur/audio", "auto");
      updateData.audioPublicKey = uploadRes.public_id;
      updateData.audioUrl = uploadRes.secure_url;
    }

    const mezmur = await Mezmurs.findByIdAndUpdate(id, updateData, { new: true });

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
      message: "Mezmur updated successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error updating mezmur:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to update mezmur",
      data: null,
    });
  }
};

export const deleteMezmur = async (req, res) => {
  try {
    const { id } = req.params;
    const mezmur = await Mezmurs.findByIdAndDelete(id);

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
      message: "Mezmur deleted successfully",
      data: mezmur,
    });
  } catch (error) {
    console.error("Error deleting mezmur:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to delete mezmur",
      data: null,
    });
  }
};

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

    const searchQuery = query
      ? {
          $or: [
            { title: new RegExp(query, "i") },
            { zemary: new RegExp(query, "i") },
            { poemContent: new RegExp(query, "i") },
          ],
        }
      : {};

    const mezmurs = await Mezmurs.find(searchQuery).skip(offset).limit(limit);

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
