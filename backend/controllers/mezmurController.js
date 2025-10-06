import Mezmurs from "../models/mezmurs.js";
import cloudinary from "../config/cloudinery.js";
import streamifier from "streamifier";
import mongoose from "mongoose";

const uploadToCloudinary = (fileBuffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options, // Now accepts a full options object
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
    const { title, zemary, poemContent } = req.body;

    let poemType = req.files?.image ? 'image' : 'markdown';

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

    // 1. Fetch the existing Mezmur first
    const existingMezmur = await Mezmurs.findById(id);
    if (!existingMezmur) {
      return res.status(404).json({
        success: false,
        error: "NotFound",
        message: "Mezmur not found",
        data: null,
      });
    }

    // 2. Handle Image Upload/Replacement
    if (req.files?.image) {
      // Use the existing public_id to overwrite, or a new one if switching from markdown
      const targetPublicId = existingMezmur.imagePublicKey || `mezmur/images/${existingMezmur._id}`;

      const uploadOptions = {
        folder: "mezmur/images",
        public_id: targetPublicId, // This is the key to overwriting
        invalidate: true, // Clears the CDN cache
        overwrite: true
      };

      const uploadRes = await uploadToCloudinary(req.files.image[0].buffer, uploadOptions);
      updateData.imagePublicKey = uploadRes.public_id;

      // If this was a markdown-type poem, now it's an image-type
      if (existingMezmur.poemType === 'markdown' || !updateData.poemContent) {
        updateData.poemContent = uploadRes.secure_url;
      }
      updateData.poemType = 'image'; // Set type to image

      // If the user is switching FROM markdown TO image, delete the old image if it existed
      if (existingMezmur.poemType === 'image' && existingMezmur.imagePublicKey) {
        // The new upload will have overwritten the file, so no need to delete
      }
    }

    // 3. Handle Audio Upload/Replacement (similar logic)
    if (req.files?.audio) {
      const targetPublicId = existingMezmur.audioPublicKey || `mezmur/audio/${existingMezmur._id}`;
      
      const uploadOptions = {
        folder: "mezmur/audio",
        resource_type: "auto",
        public_id: targetPublicId,
        invalidate: true,
        overwrite: true
      };

      const uploadRes = await uploadToCloudinary(req.files.audio[0].buffer, uploadOptions);
      updateData.audioPublicKey = uploadRes.public_id;
      updateData.audioUrl = uploadRes.secure_url;
    }

    // 4. Handle switching FROM image TO markdown
    if (updateData.poemType === 'markdown' && existingMezmur.poemType === 'image') {
      // User is switching away from an image to markdown text
      if (existingMezmur.imagePublicKey) {
        // Optionally delete the image from Cloudinary
        await cloudinary.uploader.destroy(existingMezmur.imagePublicKey, { invalidate: true });
        updateData.imagePublicKey = null; // Remove the public key from the database
      }
    }

    // 5. Update the document in the database
    const updatedMezmur = await Mezmurs.findByIdAndUpdate(id, updateData, { new: true });

    return res.status(200).json({
      success: true,
      message: "Mezmur updated successfully",
      data: updatedMezmur,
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
    
    // 1. Find the mezmur first to get the Cloudinary public_ids
    const mezmur = await Mezmurs.findById(id);
    if (!mezmur) {
      return res.status(404).json({
        success: false,
        error: "NotFound",
        message: "Mezmur not found",
        data: null,
      });
    }

    // 2. Delete associated files from Cloudinary
    const deletionPromises = [];
    if (mezmur.imagePublicKey) {
      deletionPromises.push(cloudinary.uploader.destroy(mezmur.imagePublicKey, { invalidate: true }));
    }
    if (mezmur.audioPublicKey) {
      // For audio/video, you must specify the resource_type
      deletionPromises.push(cloudinary.uploader.destroy(mezmur.audioPublicKey, { resource_type: "video", invalidate: true }));
    }

    // Wait for all files to be deleted from Cloudinary
    await Promise.all(deletionPromises);

    // 3. Delete the document from MongoDB
    await Mezmurs.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Mezmur and associated files deleted successfully",
      data: mezmur, // Sending back the deleted document data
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

    const mezmurs = await Mezmurs.find(searchQuery) /*.sort({searchCount: -1, updatedAt: -1}) */ .skip(offset).limit(limit);
    if (!mezmurs.length) {
      return res.status(404).json({
        success: false,
        error: "NotFound",
        message: "Mezmurs not found",
        data: null,
      });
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
      return res.status(400).json({
        success: false,
        message: "Invalid or empty ID string provided",
        data: null,
      });
    }

    const idArray = ids.split(',').map(id => id.trim()).filter(id => mongoose.Types.ObjectId.isValid(id));
    const mezmurs = await Mezmurs.find({ _id: { $in: idArray } });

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