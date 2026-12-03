import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { verifyToken, AuthRequest } from "../middleware/auth";
import { isValidPhoto } from "../utils/photo";

const router = Router();

const createToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });

router.post("/register", async (req: Request, res: Response) => {
  try {
    const {
      role,
      name,
      email,
      phone,
      password,
      school,
      grade,
      parentName,
      parentPhone,
      subject,
      university,
      degree,
      experience,
      price,
      city,
      lessonFormat,
      photo,
    } = req.body;

    if (role !== "student" && role !== "teacher") {
      res.status(400).json({ message: "Rol düzgün deyil" });
      return;
    }
    if (photo && (role !== "teacher" || !isValidPhoto(photo))) {
      res
        .status(400)
        .json({ message: "Şəkil düzgün deyil və ya çox böyükdür" });
      return;
    }
    if (!name || !email || !phone || !password || password.length < 8) {
      res.status(400).json({ message: "Məlumatlar tam deyil" });
      return;
    }

    const exists = await User.findOne({ email: String(email).toLowerCase() });
    if (exists) {
      res.status(409).json({ message: "Bu e-poçt artıq qeydiyyatdadır" });
      return;
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      role,
      name,
      email,
      phone,
      password: hashed,
      school,
      grade,
      parentName,
      parentPhone,
      subject,
      university,
      degree,
      experience,
      price,
      city,
      lessonFormat,
      photo: photo || undefined,
    });

    res.status(201).json({
      token: createToken(user.id, user.role),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server xətası" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: String(email).toLowerCase() });
    const ok = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !ok) {
      res.status(401).json({ message: "E-poçt və ya şifrə səhvdir" });
      return;
    }

    res.json({
      token: createToken(user.id, user.role),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server xətası" });
  }
});

router.get("/me", verifyToken, async (req: Request, res: Response) => {
  const user = await User.findById((req as AuthRequest).user?.id).select(
    "-password",
  );
  res.json(user);
});

export default router;