import express from "express";
import { sendContactMessage } from "../controllers/contactController.js";

const router = express.Router();

// Public route to send contact messages
router.post("/send", sendContactMessage);

export default router;
