import express from "express";
import cors from "cors"
const app = express();

// --- Core Middlewares ---
app.use(express.json()); // parse JSON body
app.use(express.urlencoded({ extended: true }));
app.use(cors());


import profileRouter from "./routers/profile-router.js";
app.use("/api/v1",profileRouter);
import followingRouter from "./routers/following-router.js";
app.use("/api/v1",followingRouter);

// --- Global Error Handler ---
app.use((err, req, res, next) => {
  console.error("Error:", err);

  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});
export default app;
