const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    series: {
        type: String,
        default: "General"
    },
    price: {
        type: Number,
        required: true
    },
    edition: {
        type: String,
        default: ""
    },
    condition: {
        type: String,
        default: "Mint in Box"
    },
    image: {
        type: String,
        default: ""
    },
    badge: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    stock: {
        type: Number,
        default: 10
    },

    // who listed it — null/absent for official Collectors Forge stock
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    sellerName: {
        type: String,
        default: ""
    },

    // true = official Collectors Forge item (added by admin), false = community-sold item
    isOfficial: {
        type: Boolean,
        default: true
    },

    // pending -> waiting for admin approval (community listings only)
    // approved -> visible in the shop
    // hidden -> was approved before, admin unpublished it
    status: {
        type: String,
        enum: ["pending", "approved", "hidden"],
        default: "approved"
    }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
