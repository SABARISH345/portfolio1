import { Router } from "express";
import { getPublicProjects, getAllProjects, createProject, updateProject, deleteProject, toggleProjectVisibility, uploadProjectImage } from "../controllers/projectController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getPublicProjects);
router.get("/all", protectAdmin, getAllProjects);
router.post("/", protectAdmin, createProject);
router.post("/upload-image", protectAdmin, uploadSingleImage, uploadProjectImage);
router.put("/:id", protectAdmin, updateProject);
router.delete("/:id", protectAdmin, deleteProject);
router.put("/:id/visibility", protectAdmin, toggleProjectVisibility);

export default router;
