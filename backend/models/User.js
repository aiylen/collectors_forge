const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    gender: {
        type: String,
        enum: ["male", "female", "unspecified"],
        default: "unspecified"
    },

    // id of a chosen preset avatar, e.g. "m1", "f3" — see AVATAR list on the frontend
    avatar: {
        type: String,
        default: ""
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);