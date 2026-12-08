import express from "express";
import mongoose from "mongoose";
import Parcel from "../models/Parcel.js";
import Hub from "../models/Hub.js";
import { authGuard } from "../middleware/authGuard.js";
import { authorize } from "../middleware/authorize.js";
import { validateParcel } from "../middleware/validateParcel.js";
const router = express.Router();
const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

router.post("/", authGuard, authorize("customer"), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    if (!mongoose.isValidObjectId(originHubId)) return res.status(400).json({ success: false, message: "A valid originHubId is required." });
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: "Origin hub was not found or is not operational." });
    const base = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === "express" ? base * 1.5 : base);
    const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId,
      destinationCity: destinationCity.trim(), weightKg, serviceType, charge, status: "booked"
    });
    res.status(201).json({ success: true, message: "Parcel booked successfully.", parcel });
  } catch (error) { next(error); }
});

router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city pincode").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: parcels.length, parcels });
  } catch (error) { next(error); }
});

router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid parcel ID." });
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found." });
    if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: "You can only cancel your own parcels." });
    if (parcel.status !== "booked") return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled." });
    parcel.status = "cancelled";
    await parcel.save();
    res.status(200).json({ success: true, message: "Parcel cancelled successfully.", parcel });
  } catch (error) { next(error); }
});

router.patch("/:id/status", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid parcel ID." });
    const { status } = req.body;
    if (!FLOW.includes(status)) return res.status(400).json({ success: false, message: "Invalid parcel status." });
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found." });
    if (FLOW.indexOf(status) !== FLOW.indexOf(parcel.status) + 1) {
      return res.status(400).json({ success: false, message: "Status must advance exactly one step at a time." });
    }
    parcel.status = status;
    await parcel.save();
    res.status(200).json({ success: true, message: "Parcel status updated successfully.", parcel });
  } catch (error) { next(error); }
});
export default router;
