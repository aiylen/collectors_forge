const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const authMiddleware = require("../middleware/auth");

// ---------------- CONTACT: submit a message (logged-in users only) ----------------
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const newMessage = await Message.create({
            name,
            email,
            subject,
            message,
            user: req.user.id
        });

        res.status(201).json({
            message: "Your message has been sent successfully.",
            data: newMessage
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
