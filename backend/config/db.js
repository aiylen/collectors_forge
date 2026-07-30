const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL || "mongodb://localhost:27017/collectors-forge");
        console.log("MongoDB Connected");
    }
    catch (error) {
        console.log("Error connecting to MongoDB:", error);
    }
};

module.exports = connectDB;
