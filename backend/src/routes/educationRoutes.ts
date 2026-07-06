import { Router } from "express";
import { getPublicEducation, getAllEducation, createEducation, updateEducation, deleteEducation, toggleEducationVisibility } from "../controllers/educationController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getPublicEducation);
router.get("/all", protectAdmin, getAllEducation);
router.post("/", protectAdmin, createEducation);
router.put("/:id", protectAdmin, updateEducation);
router.delete("/:id", protectAdmin, deleteEducation);
router.put("/:id/visibility", protectAdmin, toggleEducationVisibility);

export default router;
