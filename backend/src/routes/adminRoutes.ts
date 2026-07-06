import { Router, Request, Response } from "express";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/test", protectAdmin, (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Admin access verified",
  });
});

export default router;
