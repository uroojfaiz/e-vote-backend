import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import { startEligibilityCron } from "./utils/eligibilityCron.js";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
import benefitRoutes from "./routes/benefitRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Ensure DB connection on every request (serverless-safe for Vercel)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => res.json({ status: "ok", message: "E-Vote Pakistan API running" }));

app.get("/api/health", (req, res) => res.json({ status: "ok", message: "E-Vote Pakistan API running" }));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/benefits", benefitRoutes);

const PORT = process.env.PORT || 5000;

// Only run cron + listen when NOT on Vercel serverless
if (process.env.VERCEL !== "1") {
  connectDB().then(() => {
    startEligibilityCron();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  });
}

export default app;
