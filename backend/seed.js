// One-time script to create the admin account.
//
// Run once from the backend folder:
//   node seed.js
//
// Product/blog seeding lives in separate scripts (seedOfficialCollectibles.js,
// seedOfficialBlogs.js) so this file stays focused on account setup only.

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

const ADMIN_EMAIL = "admin@collectorsforge.com";
const ADMIN_PASSWORD = "Admin@123";

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URL || "mongodb://localhost:27017/collectors-forge");
    console.log("MongoDB connected for seeding...");

    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (!existingAdmin) {
      const hashPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await User.create({
        username: "admin",
        email: ADMIN_EMAIL,
        password: hashPassword,
        role: "admin"
      });
      console.log(`Admin created -> email: ${ADMIN_EMAIL} | password: ${ADMIN_PASSWORD}`);
    } else {
      console.log("Admin already exists, skipping.");
    }

    console.log("Seeding complete. Run 'npm run seed:collectibles' and 'npm run seed:blogs' next to populate the shop and blog.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
