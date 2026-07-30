const express = require("express");
const router = express.Router();
const DM = require("../models/DM");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");

// all routes here require login
router.use(authMiddleware);

// ---------------- Send a message to another user ----------------
router.post("/", async (req, res) => {
    try {
        const { recipientId, productId, text } = req.body;

        if (!recipientId || !text) {
            return res.status(400).json({ message: "Recipient and message text are required." });
        }

        if (recipientId === req.user.id) {
            return res.status(400).json({ message: "You can't message yourself." });
        }

        const recipient = await User.findById(recipientId).select("username");
        if (!recipient) return res.status(404).json({ message: "Recipient not found." });

        const dm = await DM.create({
            sender: req.user.id,
            recipient: recipientId,
            product: productId || null,
            text
        });

        const populated = await dm.populate([
            { path: "sender", select: "username" },
            { path: "recipient", select: "username" },
            { path: "product", select: "name image" }
        ]);

        res.status(201).json({ message: "Message sent.", data: populated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- List conversation threads (grouped by the other participant, tagged buy/sell/general) ----------------
router.get("/conversations", async (req, res) => {
    try {
        const myId = req.user.id;

        const allMessages = await DM.find({ $or: [{ sender: myId }, { recipient: myId }] })
            .sort({ createdAt: 1 })
            .populate("sender", "username")
            .populate("recipient", "username")
            .populate("product", "seller");

        const groups = {};

        for (const msg of allMessages) {
            const isMine = String(msg.sender._id) === String(myId);
            const other = isMine ? msg.recipient : msg.sender;
            if (!other) continue; // other user was deleted

            const key = String(other._id);
            if (!groups[key]) {
                groups[key] = {
                    userId: other._id,
                    username: other.username,
                    lastMessage: "",
                    lastAt: null,
                    unreadCount: 0,
                    role: "general",
                    roleSet: false,
                };
            }

            const g = groups[key];

            // role is decided by whichever message started the conversation
            if (!g.roleSet) {
                if (msg.product && msg.product.seller) {
                    g.role = String(msg.product.seller) === String(myId) ? "sell" : "buy";
                }
                g.roleSet = true;
            }

            g.lastMessage = msg.text;
            g.lastAt = msg.createdAt;

            if (!isMine && !msg.read) g.unreadCount += 1;
        }

        const conversations = Object.values(groups)
            .map(({ roleSet, ...rest }) => rest)
            .sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));

        res.json(conversations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- Get full thread with a specific user (and mark their messages as read) ----------------
router.get("/:userId", async (req, res) => {
    try {
        const otherId = req.params.userId;

        const thread = await DM.find({
            $or: [
                { sender: req.user.id, recipient: otherId },
                { sender: otherId, recipient: req.user.id }
            ]
        })
            .sort({ createdAt: 1 })
            .populate("sender", "username")
            .populate("recipient", "username")
            .populate("product", "name image");

        await DM.updateMany(
            { sender: otherId, recipient: req.user.id, read: false },
            { $set: { read: true } }
        );

        res.json(thread);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
