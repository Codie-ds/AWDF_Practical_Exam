import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import hubRoutes from "./routes/hubRoutes.js";
import parcelRoutes from "./routes/parcelRoutes.js";

const app = express();
app.use(requestLogger);
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => res.status(200).json({
  success: true, message: "SwiftParcel API is running.", port: Number(process.env.PORT) || 8000
}));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 8000;
async function startServer() {
  try {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error("MONGO_URI and JWT_SECRET must be set in backend/.env");
    await connectDB();
    app.listen(PORT, () => console.log(`SwiftParcel backend running at http://localhost:${PORT}`));
  } catch (error) {
    console.error(`Backend startup failed: ${error.message}`);
    process.exit(1);
  }
}
startServer();
