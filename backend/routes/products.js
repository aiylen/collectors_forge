const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

// ---------------- PUBLIC: list approved products (used by Shop page, official + community) ----------------
router.get("/", async (req, res) => {
    try {
        const products = await Product.find({ status: "approved" }).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- PUBLIC: single product ----------------
router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- USER: submit a collectible for sale (goes to pending, needs admin approval) ----------------
router.post("/sell", authMiddleware, async (req, res) => {
    try {
        const { name, series, price, edition, condition, image, badge, description, stock } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({ message: "Name and price are required." });
        }

        const seller = await User.findById(req.user.id).select("username");
        if (!seller) return res.status(404).json({ message: "User not found." });

        const product = await Product.create({
            name, series, price, edition, condition, image, badge, description,
            stock: stock || 1,
            seller: seller._id,
            sellerName: seller.username,
            isOfficial: false,
            status: "pending"
        });

        res.status(201).json({
            message: "Your collectible has been submitted and is waiting for admin approval.",
            product
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: create an official product (auto-approved) ----------------
router.post("/", authMiddleware, isAdmin, async (req, res) => {
    try {
        const { name, series, price, edition, condition, image, badge, description, stock } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({ message: "Name and price are required" });
        }

        const product = new Product({
            name, series, price, edition, condition, image, badge, description, stock,
            isOfficial: true,
            status: "approved"
        });

        await product.save();
        res.status(201).json({ message: "Product created successfully", product });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: update product ----------------
router.put("/:id", authMiddleware, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!product) return res.status(404).json({ message: "Product not found" });

        res.json({ message: "Product updated successfully", product });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- ADMIN: delete product ----------------
router.delete("/:id", authMiddleware, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
