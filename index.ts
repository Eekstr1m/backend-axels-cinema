import express from "express";
import cors from "cors";
import { connectDB } from "./src/db/db.js";
import { getMoviesRoutes } from "./src/routes/movies.routes.js";
import { getSessionsRoutes } from "./src/routes/sessions.routes.js";
import { getBookingRoutes } from "./src/routes/booking.routes.js";

// Server Setup
const PORT = process.env.PORT || 3000;
const app = express();

// Cors
const corsOptions = {
  // origin: process.env.CORS_ORIGIN,
  origin: "*",
  credentials: true,
};
app.use(cors(corsOptions));

// Middleware
app.use(express.json());

// Routes
app.use("/movies", getMoviesRoutes());
app.use("/sessions", getSessionsRoutes());
app.use("/booking", getBookingRoutes());

// Start Server
app.listen(PORT, () => {
  connectDB();
  console.log(`Cinema API Server running on PORT:${PORT}`);
});
