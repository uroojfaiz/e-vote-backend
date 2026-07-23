import express from "express";
import { getBenefitsForUser, applyToBenefit, getMyApplications } from "../controllers/benefitController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/", protect, getBenefitsForUser);
router.get("/my-applications", protect, getMyApplications);
router.post("/:id/apply", protect, applyToBenefit);

export default router;
