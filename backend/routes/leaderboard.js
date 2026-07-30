const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// ---------------- PUBLIC: top collectors, ranked by their real approved listings ----------------
// Since there's no live purchase/order system yet, "collection size" is measured by each
// seller's approved marketplace listings — real, live data straight from the Products collection.
router.get("/", async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 100, 100);

        const ranked = await Product.aggregate([
            { $match: { isOfficial: false, status: "approved", seller: { $ne: null } } },
            {
                $group: {
                    _id: "$seller",
                    username: { $first: "$sellerName" },
                    itemCount: { $sum: 1 },
                    totalValue: { $sum: "$price" },
                    topCategory: { $first: "$series" },
                    categories: { $addToSet: "$series" },
                }
            },
            { $sort: { totalValue: -1, itemCount: -1 } },
            { $limit: limit }
        ]);

        const withRank = ranked.map((r, i) => ({
            rank: i + 1,
            userId: r._id,
            username: r.username,
            itemCount: r.itemCount,
            totalValue: r.totalValue,
            collectionType: r.categories.slice(0, 3).join(", ") || "General",
        }));

        res.json(withRank);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
