require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());

// serve uploaded images (blog cover images, etc.)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// connect to database
connectDB();

// routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/contact", require("./routes/contact"));
app.use("/api/blogs", require("./routes/blogs"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/leaderboard", require("./routes/leaderboard"));
app.use("/api/stats", require("./routes/stats"));
app.use("/api/orders", require("./routes/orders"));

app.get("/", (req, res) => {
    res.json({ message: "Collectors Forge API is running" });
});

// start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
