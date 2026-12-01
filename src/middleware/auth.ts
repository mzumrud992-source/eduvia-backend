import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token yoxdur" });
    return;
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
      role: string;
    };
    (req as AuthRequest).user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Token etibarsızdır" });
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if ((req as AuthRequest).user?.role !== "admin") {
    res.status(403).json({ message: "Yalnız admin üçün" });
    return;
  }
  next();
};