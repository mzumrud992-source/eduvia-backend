import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import teacherRoutes from "./routes/teachers";
import adminRoutes from "./routes/admin";
import profileRoutes from "./routes/profile";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "300kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => {
    console.log("MongoDB qoşuldu");
    app.listen(PORT, () => console.log(`Server ${PORT} portunda işləyir`));
  })
  .catch((err) => console.error("DB xətası:", err));