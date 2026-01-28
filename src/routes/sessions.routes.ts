import { Router } from "express";
import {
  generateSessionsForMovies,
  generateSessionsForMoviesSql,
  getSessionByDateForMovie,
  getSessionByDateForMovieSql,
  getSessionById,
  getSessionByIdSql,
  getSessions,
  getSessionsByMovie,
  getSessionsByMovieSql,
  getSessionsDatesForMovie,
  getSessionsDatesForMovieSql,
} from "../controllers/sessions.controller";

export const getSessionsRoutes = () => {
  const router = Router();

  router.get("/", getSessions);
  router.get("/generate", generateSessionsForMovies);
  router.get("/movie/:movieId", getSessionsByMovie);
  router.get("/movie/:movieId/date/:date", getSessionByDateForMovie);
  router.get("/movie/:movieId/dates", getSessionsDatesForMovie);
  router.get("/:sessionId", getSessionById);

  // SQL
  router.get("/sql/generate", generateSessionsForMoviesSql);
  router.get("/sql/movie/:movieId", getSessionsByMovieSql);
  router.get("/sql/movie/:movieId/date/:date", getSessionByDateForMovieSql);
  router.get("/sql/movie/:movieId/dates", getSessionsDatesForMovieSql);
  router.get("/sql/:sessionId", getSessionByIdSql);

  return router;
};
