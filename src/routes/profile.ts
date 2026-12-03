import { Router, Request, Response } from "express";
import User from "../models/User";
import { verifyToken, AuthRequest } from "../middleware/auth";
import { isValidPhoto } from "../utils/photo";

const router = Router();

router.patch("/photo", verifyToken, async (req: Request, res: Response) => {
  const auth = (req as AuthRequest).user;
  const { photo } = req.body;

  if (auth?.role !== "teacher") {
    res.status(403).json({ message: "Yalnız müəllim şəkil əlavə edə bilər" });
    return;
  }
  if (!isValidPhoto(photo)) {
    res.status(400).json({ message: "Şəkil düzgün deyil və ya çox böyükdür" });
    return;
  }

  await User.findByIdAndUpdate(auth.id, { photo });
  res.json({ photo });
});

export default router;