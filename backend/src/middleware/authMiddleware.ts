import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare module "express" {
  interface Request {
    admin?: {
      adminId: string;
      role: string;
    };
  }
}

export function protectAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // Check if Authorization header exists and uses Bearer format
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  // Extract token
  const token = authHeader.substring(7); // Remove "Bearer " prefix

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    res.status(500).json({
      success: false,
      message: "Server configuration error",
    });
    return;
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, jwtSecret) as {
      adminId: string;
      role: string;
    };

    // Check if role is admin
    if (decoded.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Admin access required",
      });
      return;
    }

    // Attach admin info to request
    req.admin = {
      adminId: decoded.adminId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
