import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User";

dotenv.config();

async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL və ADMIN_PASSWORD .env-də olmalıdır");
  }

  await mongoose.connect(process.env.MONGO_URI as string);

  const hashed = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email: email.toLowerCase() });

  if (existing) {
    existing.role = "admin";
    existing.password = hashed;
    await existing.save();
    console.log("Admin yeniləndi");
  } else {
    await User.create({
      name: "Admin",
      email,
      phone: "-",
      password: hashed,
      role: "admin",
    });
    console.log("Admin yaradıldı");
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});