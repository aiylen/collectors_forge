const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Product = require("../models/Product");
const Message = require("../models/Message");
const Blog = require("../models/Blog");
const Order = require("../models/Order");
const authMiddleware = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");
const uploadBlogCover = require("../middleware/upload");
const fs = require("fs");
const path = require("path");

// ---------------- ADMIN: dashboard stats ----------------
router.get("/stats", authMiddleware, isAdmin, async (req, res) => {
    try {
        const [productCount, userCount, messageCount, pendingBlogCount, pendingProductCount, communityListingCount, adminCount, orderCount] = await Promise.all([
            Product.countDocuments(),
            User.countDocuments(),
            Message.countDocuments(),
            Blog.countDocuments({ status: "pending" }),
            Product.countDocuments({ status: "pending" }),
            Product.countDocuments({ isOfficial: false }),
            User.countDocuments({ role: "admin" }),
            Order.countDocuments()
        ]);

        res.json({
            productCount,
            userCount,
            messageCount,
            pendingBlogCount,
            pendingProductCount,
            communityListingCount,
            adminCount,
            orderCount
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: list all orders ----------------
router.get("/orders", authMiddleware, isAdmin, async (req, res) => {
    try {
        const orders = await Order.find().populate("buyer", "username email").sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: update an order's fulfillment status ----------------
router.patch("/orders/:id/status", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(status)) {
            return res.status(400).json({ message: "Invalid status." });
        }

        const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!order) return res.status(404).json({ message: "Order not found." });

        res.json({ message: "Order status updated.", data: order });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: list all products (any status), with seller info ----------------
router.get("/products", authMiddleware, isAdmin, async (req, res) => {
    try {
        const products = await Product.find().populate("seller", "username email").sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: update a product's status (approve / hide / re-approve) ----------------
router.patch("/products/:id/status", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["pending", "approved", "hidden"].includes(status)) {
            return res.status(400).json({ message: "Invalid status." });
        }

        const product = await Product.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!product) return res.status(404).json({ message: "Product not found." });

        res.json({ message: "Product status updated.", data: product });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: list all contact messages ----------------
router.get("/messages", authMiddleware, isAdmin, async (req, res) => {
    try {
        const messages = await Message.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: list all users ----------------
router.get("/users", authMiddleware, isAdmin, async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: promote/demote a user's role ----------------
router.patch("/users/:id/role", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { role } = req.body;

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({ message: "Invalid role." });
        }

        if (req.params.id === req.user.id) {
            return res.status(400).json({ message: "You can't change your own role." });
        }

        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
        if (!user) return res.status(404).json({ message: "User not found." });

        res.json({ message: "User role updated.", data: user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: delete a user ----------------
router.delete("/users/:id", authMiddleware, isAdmin, async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ message: "You can't delete your own account." });
        }

        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found." });

        res.json({ message: "User deleted." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: list all blogs (any status) ----------------
router.get("/blogs", authMiddleware, isAdmin, async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json(blogs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: create an official "Team-Forge" blog (auto-approved) ----------------
router.post("/blogs", authMiddleware, isAdmin, uploadBlogCover, async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required." });
        }

        const coverImage = req.file ? `/uploads/blogs/${req.file.filename}` : "";

        const blog = await Blog.create({
            title,
            content,
            coverImage,
            authorName: "Team-Forge",
            author: req.user.id,
            isOfficial: true,
            status: "approved"
        });

        res.status(201).json({ message: "Official blog published.", data: blog });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: edit an existing blog (title / content / cover image) ----------------
router.put("/blogs/:id", authMiddleware, isAdmin, uploadBlogCover, async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required." });
        }

        const existingBlog = await Blog.findById(req.params.id);
        if (!existingBlog) return res.status(404).json({ message: "Blog not found." });

        const updates = { title, content };

        if (req.file) {
            // a new image was uploaded -- use it, and clean up the old one if it was a local upload
            updates.coverImage = `/uploads/blogs/${req.file.filename}`;

            if (existingBlog.coverImage && existingBlog.coverImage.startsWith("/uploads/blogs/")) {
                const oldPath = path.join(__dirname, "..", existingBlog.coverImage);
                fs.unlink(oldPath, () => {}); // best-effort cleanup, ignore errors
            }
        }
        // if no new file was uploaded, the existing coverImage is left untouched

        const blog = await Blog.findByIdAndUpdate(req.params.id, updates, { new: true });

        res.json({ message: "Blog updated.", data: blog });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: update a blog's status (approve / hide / re-approve) ----------------
router.patch("/blogs/:id/status", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["pending", "approved", "hidden"].includes(status)) {
            return res.status(400).json({ message: "Invalid status." });
        }

        const blog = await Blog.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!blog) return res.status(404).json({ message: "Blog not found." });

        res.json({ message: "Blog status updated.", data: blog });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: permanently delete a blog ----------------
router.delete("/blogs/:id", authMiddleware, isAdmin, async (req, res) => {
    try {
        const blog = await Blog.findByIdAndDelete(req.params.id);
        if (!blog) return res.status(404).json({ message: "Blog not found." });
        res.json({ message: "Blog deleted." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
