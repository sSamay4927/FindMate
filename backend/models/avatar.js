
const fs = require("fs");
const path = require("path");
const knex = require("../config/knex");

const USERS_TABLE = "users";
const UPLOAD_DIR = path.join(__dirname, "..", "uploads", "avatars");

// Ensure upload dir exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Saves a processed avatar image to local disk and stores its relative path in DB.
 * @param {string} email - user's email
 * @param {string} fileName - base filename (without extension)
 * @param {Buffer} buffer - image data (already processed to webp/png by route)
 * @param {string} mime - mimetype, like "image/webp" or "image/png"
 * @returns {Promise<string>} relative URL to serve (e.g., /uploads/avatars/uuid.webp)
 */
const addAvatarImage = async (email, fileName, buffer, mime) => {
  const ext = mime && mime.includes("png") ? ".png" : ".webp";
  const finalName = fileName + ext;
  const filePath = path.join(UPLOAD_DIR, finalName);
  fs.writeFileSync(filePath, buffer);

  const relativeUrl = `/uploads/avatars/${finalName}`;

  await knex(USERS_TABLE).update({ photoID: relativeUrl }).where({ email });
  return relativeUrl;
};

/**
 * Returns a map of email -> photo url (relative) for provided emails.
 * @param {string[]} emails 
 * @returns {Promise<Object<string,string|null>>}
 */
const getAvatarImages = async (emails) => {
  const rows = await knex(USERS_TABLE).select("email", "photoID").whereIn("email", emails);
  const out = {};
  emails.forEach(e => out[e] = null);
  rows.forEach(r => out[r.email] = r.photoID || null);
  return out;
};

module.exports = {
  addAvatarImage,
  getAvatarImages,
};
