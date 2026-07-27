import { Router } from "express";
import { generateStudyMaterial } from "../controllers/generateController.js";

const router = Router();

// POST /api/generate - turns notes into structured study material
router.post("/generate", generateStudyMaterial);

export default router;
