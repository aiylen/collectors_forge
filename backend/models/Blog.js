const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    coverImage: {
        type: String,
        trim: true,
        default: ""
    },

    authorName: {
        type: String,
        required: true,
        trim: true
    },

    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    isOfficial: {
        type: Boolean,
        default: false
    },

    // pending -> waiting for admin approval
    // approved -> visible on the public blog page
    // hidden -> was approved before, admin unpublished it (kept for records, not deleted)
    status: {
        type: String,
        enum: ["pending", "approved", "hidden"],
        default: "pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Blog", blogSchema);
