import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ success: false, message: "Name, valid email and password (minimum 8 characters) are required." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await Customer.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: "Email is already registered." });
    }
    const customer = await Customer.create({
      name: name.trim(), email: normalizedEmail,
      password: await bcrypt.hash(password, 10), phone, role: "customer"
    });
    return res.status(201).json({
      success: true, message: "Customer registered successfully.",
      customer: { id: customer._id, _id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });
    const customer = await Customer.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );
    return res.status(200).json({
      success: true, token,
      customer: { id: customer._id, _id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) { next(error); }
});
export default router;
