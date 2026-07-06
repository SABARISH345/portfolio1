import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { connectDatabase } from "../config/database.js";

async function createAdmin(): Promise<void> {
  let isConnected = false;

  try {
    // Read CLI arguments
    const args = process.argv.slice(2);
    const email = args[0];
    const password = args[1];

    // Validate inputs
    if (!email) {
      console.error("Error: Email is required");
      process.exit(1);
    }

    if (!password) {
      console.error("Error: Password is required");
      process.exit(1);
    }

    if (password.length < 8) {
      console.error("Error: Password must be at least 8 characters long");
      process.exit(1);
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Connect to database
    await connectDatabase();
    isConnected = true;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: normalizedEmail });
    if (existingAdmin) {
      console.error("Error: An admin with this email already exists");
      await mongoose.disconnect();
      process.exit(1);
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create admin
    await Admin.create({
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully");

    // Disconnect from database
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating admin account");

    // Disconnect if connection was established
    if (isConnected) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
}

createAdmin();
