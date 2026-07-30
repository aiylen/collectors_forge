const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const authMiddleware = require("../middleware/auth");

function genOrderNumber() {
    const rand = Math.random().toString(36).toUpperCase().slice(2, 8);
    return "CF-" + rand;
}

// ---------------- Place a Cash on Delivery order (login required) ----------------
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { items, shipping, deliveryMethod, deliveryPrice, subtotal, discount, tax, total } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "Your cart is empty." });
        }

        const required = ["firstName", "lastName", "email", "phone", "address", "city"];
        for (const field of required) {
            if (!shipping || !shipping[field] || !String(shipping[field]).trim()) {
                return res.status(400).json({ message: "Please fill in all required contact and shipping fields." });
            }
        }

        let orderNumber = genOrderNumber();
        // extremely unlikely, but guard against a collision on the unique index
        while (await Order.findOne({ orderNumber })) {
            orderNumber = genOrderNumber();
        }

        const order = await Order.create({
            orderNumber,
            buyer: req.user.id,
            items,
            shipping,
            deliveryMethod,
            deliveryPrice: deliveryPrice || 0,
            subtotal,
            discount: discount || 0,
            tax: tax || 0,
            total,
            paymentMethod: "Cash on Delivery",
            status: "pending",
        });

        res.status(201).json({ message: "Order placed successfully.", order });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------------- Get the logged-in user's own orders ----------------
router.get("/mine", authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
