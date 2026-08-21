const express = require("express");
const router = express.Router();
const Blog = require("../models/Blog");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");

// ---------------- PUBLIC: list approved blogs (visible to everyone) ----------------
router.get("/", async (req, res) => {
    try {
        const blogs = await Blog.find({ status: "approved" }).sort({ createdAt: -1 });
        res.json(blogs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ---------------- PUBLIC: get a single approved blog by id (for the blog detail page) ----------------
router.get("/:id", async (req, res) => {
    try {
        const blog = await Blog.findOne({ _id: req.params.id, status: "approved" });
        if (!blog) {
            return res.status(404).json({ message: "Blog not found." });
        }
        res.json(blog);
    } catch (error) {
        // Invalid ObjectId format etc. -> treat as not found rather than a server error
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Blog not found." });
        }
        res.status(500).json({ message: error.message });
    }
});

// ---------------- USER: submit a new blog (goes to pending, needs admin approval) ----------------
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, content, coverImage } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required." });
        }

        const user = await User.findById(req.user.id).select("username");
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        const blog = await Blog.create({
            title,
            content,
            coverImage: coverImage || "",
            authorName: user.username,
            author: user._id,
            isOfficial: false,
            status: "pending"
        });

        res.status(201).json({
            message: "Your blog has been submitted and is waiting for admin approval.",
            data: blog
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
