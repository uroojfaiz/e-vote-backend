import express from "express";
import { createElection, getElectionsForUser, getAllElections, castVote, updateElection, deleteElection } from "../controllers/electionController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.get("/mine", protect, getElectionsForUser);
router.get("/all", protect, adminOnly, getAllElections);
router.post("/", protect, adminOnly, createElection);
router.put("/:id", protect, adminOnly, updateElection);
router.delete("/:id", protect, adminOnly, deleteElection);
router.post("/vote", protect, castVote);

export default router;
