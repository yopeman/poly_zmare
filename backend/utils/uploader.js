import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let resourceType = "image";

    if (file.mimetype.startsWith("audio/")) {
      resourceType = "video"; // Cloudinary treats audio as 'video' resources
    }

    return {
      folder: "uploads",
      resource_type: resourceType,
      // allowed_formats: ["jpg", "jpeg", "png", "gif", "mp3", "wav", "ogg"]
    };
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("audio/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images and audios are allowed!"), false);
  }
};

const upload = multer({ storage, fileFilter });

export default upload;