import { Router } from "express";
import {
  generateSessionsForMovies,
  getSessionById,
  getSessions,
  getSessionsByMovie,
} from "../controllers/sessions.controller";

export const getSessionsRoutes = () => {
  const router = Router();

  router.get("/", getSessions);
  router.get("/generate", generateSessionsForMovies);
  router.get("/movie/:movieId", getSessionsByMovie);
  router.get("/:sessionId", getSessionById);

  return router;
};
