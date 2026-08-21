const mongoose = require("mongoose");

const dmSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // optional context — which listing this conversation is about
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        default: null
    },

    text: {
        type: String,
        required: true,
        trim: true
    },

    read: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

// speeds up fetching a conversation between two specific users
dmSchema.index({ sender: 1, recipient: 1, createdAt: -1 });

module.exports = mongoose.model("DM", dmSchema);
