import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import User from "../models/User";
import { verifyToken, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(verifyToken, requireAdmin);

router.get("/users", async (_req: Request, res: Response) => {
  const users = await User.find()
    .select("-password -photo")
    .sort({ createdAt: -1 });
  res.json(users);
});

router.patch("/teachers/:id/approve", async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "ID düzgün deyil" });
    return;
  }

  const teacher = await User.findOneAndUpdate(
    { _id: id, role: "teacher" },
    { approved: true },
    { new: true },
  ).select("-password");

  if (!teacher) {
    res.status(404).json({ message: "Müəllim tapılmadı" });
    return;
  }

  res.json(teacher);
});

router.delete("/users/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "ID düzgün deyil" });
    return;
  }
  if (id === (req as AuthRequest).user?.id) {
    res.status(400).json({ message: "Özünüzü silə bilməzsiniz" });
    return;
  }

  await User.findByIdAndDelete(id);
  res.json({ message: "İstifadəçi silindi" });
});

router.patch("/teachers/:id/unapprove", async (req: Request, res: Response) => {
  const id = String(req.params.id);

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "ID düzgün deyil" });
    return;
  }

  const teacher = await User.findOneAndUpdate(
    { _id: id, role: "teacher" },
    { approved: false },
    { new: true },
  ).select("-password -photo");

  if (!teacher) {
    res.status(404).json({ message: "Müəllim tapılmadı" });
    return;
  }

  res.json(teacher);
});

export default router;
