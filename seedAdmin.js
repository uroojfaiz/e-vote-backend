// Run: node seedAdmin.js
// Creates one admin account so you can log into /admin dashboard.
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const run = async () => {
  await connectDB();
  const exists = await User.findOne({ email: "admin@evote.pk" });
  if (exists) {
    console.log("Admin already exists.");
    process.exit(0);
  }
  const hashed = await bcrypt.hash("Admin@123", 10);
  await User.create({
    fullName: "System Admin",
    email: "admin@evote.pk",
    password: hashed,
    cnic: "00000-0000000-0",
    dateOfBirth: "1990-01-01",
    gender: "other",
    province: "Sindh",
    city: "Karachi",
    domicileProvince: "Sindh",
    address: "N/A",
    educationLevel: "masters",
    employmentStatus: "employed_government",
    role: "admin",
    profileComplete: true,
    isEligibleToVote: true,
  });
  console.log("Admin created: admin@evote.pk / Admin@123");
  process.exit(0);
};

run();
