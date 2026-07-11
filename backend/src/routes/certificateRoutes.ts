import { Router } from "express";
import { getPublicCertificates, getAllCertificates, createCertificate, updateCertificate, deleteCertificate, toggleCertificateVisibility, uploadCertificateFile } from "../controllers/certificateController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { uploadCertificate } from "../middleware/certificateUploadMiddleware.js";

const router = Router();

router.get("/", getPublicCertificates);
router.get("/all", protectAdmin, getAllCertificates);
router.post("/upload", protectAdmin, uploadCertificate, uploadCertificateFile);
router.post("/", protectAdmin, createCertificate);
router.put("/:id", protectAdmin, updateCertificate);
router.delete("/:id", protectAdmin, deleteCertificate);
router.put("/:id/visibility", protectAdmin, toggleCertificateVisibility);

export default router;
