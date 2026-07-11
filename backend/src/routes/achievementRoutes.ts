import { Router } from "express";
import { getPublicAchievements, getAllAchievements, createAchievement, updateAchievement, deleteAchievement, toggleAchievementVisibility } from "../controllers/achievementController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getPublicAchievements);
router.get("/all", protectAdmin, getAllAchievements);
router.post("/", protectAdmin, createAchievement);
router.put("/:id", protectAdmin, updateAchievement);
router.delete("/:id", protectAdmin, deleteAchievement);
router.put("/:id/visibility", protectAdmin, toggleAchievementVisibility);

export default router;
