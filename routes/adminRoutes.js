import express from "express";
import { getDemographics, listUsers, createBenefit, updateBenefit, triggerEligibilityCheck, uploadBenefitImage } from "../controllers/adminController.js";
import { getBenefitsGrouped, deleteBenefit } from "../controllers/benefitController.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();
router.use(protect, adminOnly);
router.get("/demographics", getDemographics);
router.get("/users", listUsers);
router.post("/benefits", createBenefit);
router.get("/benefits", getBenefitsGrouped);
router.put("/benefits/:id", updateBenefit);
router.delete("/benefits/:id", deleteBenefit);
router.post("/upload-image", upload.single("image"), uploadBenefitImage);
router.post("/run-eligibility-check", triggerEligibilityCheck);

export default router;
