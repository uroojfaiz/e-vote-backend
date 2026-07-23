import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload a buffer (from multer memory storage) as base64 — never touches disk, Vercel-safe
export const uploadBufferToCloudinary = (buffer, mimetype, folder = "evote-pk/benefits") => {
  return new Promise((resolve, reject) => {
    const base64 = `data:${mimetype};base64,${buffer.toString("base64")}`;
    cloudinary.uploader.upload(base64, { folder }, (err, result) => {
      if (err) return reject(err);
      resolve(result.secure_url);
    });
  });
};

export default cloudinary;
