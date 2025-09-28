import multer from "multer";

// Storage configuration (temporary storage on server before upload to Cloudinary)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // save in "uploads" folder (create this folder in your project root)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  }
});

// File filter (optional: only allow images/videos)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("audios/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images and audios are allowed!"), false);
  }
};

// Multer upload middleware
const upload = multer({ storage, fileFilter });

export default upload;
