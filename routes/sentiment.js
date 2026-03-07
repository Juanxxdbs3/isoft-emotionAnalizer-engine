import { Router } from "express";
import { analyzeSentiment } from "../controllers/sentimentController.js";

const router = Router();

router.post("/analyze", analyzeSentiment);

export default router;
