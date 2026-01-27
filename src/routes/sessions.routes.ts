import { Router } from "express";
import {
  generateSessionsForMovies,
  getSessionByDateForMovie,
  getSessionById,
  getSessions,
  getSessionsByMovie,
  getSessionsDatesForMovie,
} from "../controllers/sessions.controller";

export const getSessionsRoutes = () => {
  const router = Router();

  router.get("/", getSessions);
  router.get("/generate", generateSessionsForMovies);
  router.get("/movie/:movieId", getSessionsByMovie);
  router.get("/movie/:movieId/date/:date", getSessionByDateForMovie);
  router.get("/movie/:movieId/dates", getSessionsDatesForMovie);
  router.get("/:sessionId", getSessionById);

  return router;
};
