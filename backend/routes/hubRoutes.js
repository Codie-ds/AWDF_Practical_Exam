import express from "express";
import mongoose from "mongoose";
import Hub from "../models/Hub.js";
import { authGuard } from "../middleware/authGuard.js";
import { authorize } from "../middleware/authorize.js";
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: hubs.length, hubs });
  } catch (error) { next(error); }
});

router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid hub ID." });
    if (typeof req.body.isOperational !== "boolean") return res.status(400).json({ success: false, message: "isOperational must be true or false." });
    const hub = await Hub.findByIdAndUpdate(req.params.id, { isOperational: req.body.isOperational }, { new: true, runValidators: true });
    if (!hub) return res.status(404).json({ success: false, message: "Hub not found." });
    res.status(200).json({ success: true, message: "Hub updated successfully.", hub });
  } catch (error) { next(error); }
});
export default router;
