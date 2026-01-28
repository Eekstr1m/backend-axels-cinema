import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { connectDB, connectMySQL } from "./src/db/db.js";
import { getMoviesRoutes } from "./src/routes/movies.routes.js";
import { getSessionsRoutes } from "./src/routes/sessions.routes.js";
import { getBookingRoutes } from "./src/routes/booking.routes.js";

// Server Setup
dotenv.config();
const PORT = process.env.PORT || 3003;
const app = express();

// Cors
const corsOptions = {
  origin: process.env.CORS_ORIGIN,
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
app.listen(PORT, async () => {
  await connectDB();
  await connectMySQL();
  console.log(`Cinema API Server running on PORT:${PORT}`);
});
