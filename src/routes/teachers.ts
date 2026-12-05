import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import User from "../models/User";
import { verifyToken, AuthRequest } from "../middleware/auth";

const router = Router();

const PUBLIC_FIELDS =
  "name subject university degree experience price city lessonFormat photo";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req: Request, res: Response) => {
  const { subject, city, lessonFormat, minPrice, maxPrice } = req.query;

  const filter: Record<string, unknown> = { role: "teacher", approved: true };

  if (subject) filter.subject = new RegExp(escapeRegex(String(subject)), "i");
  if (city) filter.city = new RegExp(escapeRegex(String(city)), "i");
  if (lessonFormat) filter.lessonFormat = new RegExp(escapeRegex(String(lessonFormat)), "i");

  if (minPrice || maxPrice) {
    const price: Record<string, number> = {};
    if (minPrice) price.$gte = Number(minPrice);
    if (maxPrice) price.$lte = Number(maxPrice);
    filter.price = price;
  }

  const teachers = await User.find(filter).select(PUBLIC_FIELDS).sort({ price: 1 });
  res.json(teachers);
});

router.get("/:id/contact", verifyToken, async (req: Request, res: Response) => {
  const auth = (req as AuthRequest).user;

  if (auth?.role !== "student" && auth?.role !== "admin") {
    res.status(403).json({ message: "Əlaqə məlumatı yalnız şagirdlər üçün açıqdır" });
    return;
  }

  const id = String(req.params.id);

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "ID düzgün deyil" });
    return;
  }

  const teacher = await User.findOne({ _id: id, role: "teacher", approved: true }).select(
    "phone email"
  );

  if (!teacher) {
    res.status(404).json({ message: "Müəllim tapılmadı" });
    return;
  }

  res.json({ phone: teacher.phone, email: teacher.email });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "ID düzgün deyil" });
    return;
  }

  const teacher = await User.findOne({ _id: id, role: "teacher", approved: true }).select(
    PUBLIC_FIELDS
  );

  if (!teacher) {
    res.status(404).json({ message: "Müəllim tapılmadı" });
    return;
  }

  res.json(teacher);
});

export default router;