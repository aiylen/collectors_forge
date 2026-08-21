const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Where blog cover images get stored on disk
const BLOG_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "blogs");

// Make sure the folder exists (won't error if it already does)
fs.mkdirSync(BLOG_UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, BLOG_UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueName = `blog-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, uniqueName);
    }
});

function fileFilter(req, file, cb) {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return cb(new Error("Only JPG, JPEG, PNG, and WebP images are allowed."));
    }
    cb(null, true);
}

const blogCoverUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE }
});

// Wraps multer's single-file upload so errors come back as clean JSON
// instead of crashing/returning an HTML error page.
function uploadBlogCover(req, res, next) {
    blogCoverUpload.single("coverImage")(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === "LIMIT_FILE_SIZE") {
                return res.status(400).json({ message: "Image is too large. Maximum size is 5 MB." });
            }
            return res.status(400).json({ message: err.message });
        } else if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
}

module.exports = uploadBlogCover;
