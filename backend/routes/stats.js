const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");
const Blog = require("../models/Blog");

// ---------------- PUBLIC: site-wide real stats for the homepage counters ----------------
router.get("/", async (req, res) => {
    try {
        const [listedCount, userCount, communityListingCount, blogCount] = await Promise.all([
            Product.countDocuments({ status: "approved" }),
            User.countDocuments(),
            Product.countDocuments({ status: "approved", isOfficial: false }),
            Blog.countDocuments({ status: "approved" })
        ]);

        res.json({
            listedCount,
            userCount,
            communityListingCount,
            blogCount
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
