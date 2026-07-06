import { Router } from "express";
import { getPublicSkills, createSkill, updateSkill, deleteSkill } from "../controllers/skillController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getPublicSkills);
router.post("/", protectAdmin, createSkill);
router.put("/:id", protectAdmin, updateSkill);
router.delete("/:id", protectAdmin, deleteSkill);

export default router;
