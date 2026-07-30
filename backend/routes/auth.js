const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "yourSecretKey";

// ---------------- REGISTER ----------------
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email and password are required" });
        }

        const userExists = await User.findOne({ $or: [{ email: email.toLowerCase().trim() }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: "User with this email or username already exists" });
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const user = new User({
            username,
            email: email.toLowerCase().trim(),
            password: hashPassword
        });

        await user.save();

        res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- LOGIN ----------------
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                gender: user.gender,
                avatar: user.avatar
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- CURRENT USER ----------------
const authMiddleware = require("../middleware/auth");
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- UPDATE PROFILE (username, gender, avatar) ----------------
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { username, gender, avatar } = req.body;
        const update = {};

        if (username !== undefined) {
            const trimmed = username.trim();
            if (!trimmed) return res.status(400).json({ message: "Username can't be empty." });

            const taken = await User.findOne({ username: trimmed, _id: { $ne: req.user.id } });
            if (taken) return res.status(400).json({ message: "That username is already taken." });

            update.username = trimmed;
        }

        if (gender !== undefined) {
            if (!["male", "female", "unspecified"].includes(gender)) {
                return res.status(400).json({ message: "Invalid gender value." });
            }
            update.gender = gender;
        }

        if (avatar !== undefined) {
            update.avatar = avatar;
        }

        const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true }).select("-password");
        if (!user) return res.status(404).json({ message: "User not found." });

        res.json({ message: "Profile updated.", user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
