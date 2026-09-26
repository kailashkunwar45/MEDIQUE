require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");
const bcryptjs = require("bcryptjs");

const MONGO_URI = process.env.MONGO_URI;
const EMAIL = "superadmin@mediqueue.com";
const PASSWORD = "Password@123";

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log("MongoDB Connected");

  const db = mongoose.connection.db;
  const users = db.collection("users");

  // Remove existing super admin if any
  await users.deleteOne({ email: EMAIL });

  // Hash password
  const salt = await bcryptjs.genSalt(10);
  const hashedPassword = await bcryptjs.hash(PASSWORD, salt);

  // Insert fresh super admin
  await users.insertOne({
    name: "Super Admin",
    email: EMAIL,
    password: hashedPassword,
    role: "super_admin",
    isOnboarded: true,
    isVerified: true,
    isApprovedBySuperAdmin: true,
    isBanned: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("✅ Super Admin created successfully!");
  console.log(`   Email:    ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
