
const express = require("express");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Accepts multipart/form-data with field "image" and query param ?email=...
router.post("/", upload.single("image"), async (req, res, next) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ message: "Missing email query parameter" });
    const file = req.file;
    if (!file) return res.status(400).json({ message: "Image file is required (field: image)" });

    // Convert to webp (fallback to PNG if input is PNG)
    let buffer;
    let outMime = "image.webp";
    try {
      buffer = await sharp(file.buffer).resize(512, 512, { fit: "cover" }).webp({ quality: 90 }).toBuffer();
      outMime = "image/webp";
    } catch (e) {
      buffer = await sharp(file.buffer).resize(512, 512, { fit: "cover" }).png().toBuffer();
      outMime = "image/png";
    }
    const fileName = uuidv4();
    const avatarUrl = await req.models.avatar.addAvatarImage(email, fileName, buffer, outMime);
    return res.status(201).json({ url: avatarUrl });
  } catch (err) {
    console.error("Failed to upload image", err);
    return res.status(500).json({ message: err.toString() });
  } finally {
    next();
  }
});

module.exports = router;
