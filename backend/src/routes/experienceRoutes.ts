import { Router } from "express";
import { getPublicExperiences, getAllExperiences, createExperience, updateExperience, deleteExperience, toggleExperienceVisibility } from "../controllers/experienceController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getPublicExperiences);
router.get("/all", protectAdmin, getAllExperiences);
router.post("/", protectAdmin, createExperience);
router.put("/:id", protectAdmin, updateExperience);
router.delete("/:id", protectAdmin, deleteExperience);
router.put("/:id/visibility", protectAdmin, toggleExperienceVisibility);

export default router;
