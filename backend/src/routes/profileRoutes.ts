import { Router } from "express";
import { getPublicProfile, updateProfile, uploadProfilePhoto, uploadProfileCv, downloadProfileCv, viewProfileCv } from "../controllers/profileController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { uploadProfilePhotoImage, uploadCvFile } from "../middleware/uploadMiddleware.js";

const router = Router();

// Public endpoint - no authentication required
router.get("/", getPublicProfile);

// Public CV view endpoint - no authentication required
router.get("/view-cv", viewProfileCv);

// Public CV download endpoint - no authentication required
router.get("/download-cv", downloadProfileCv);

// Admin endpoint - protected
router.put("/", protectAdmin, updateProfile);

// Profile photo upload endpoint - protected
router.post("/upload-photo", protectAdmin, uploadProfilePhotoImage, uploadProfilePhoto);

// CV upload endpoint - protected (register before dynamic routes)
router.post("/upload-cv", protectAdmin, uploadCvFile, uploadProfileCv);

export default router;
