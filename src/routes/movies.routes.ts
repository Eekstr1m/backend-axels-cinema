import { Router } from "express";
import {
  addMovie,
  getMovies,
  getMoviesSql,
  addMovieSql,
} from "../controllers/movies.controller";

export const getMoviesRoutes = () => {
  const router = Router();

  router.get("/", getMovies);
  router.post("/", addMovie);
  router.get("/sql", getMoviesSql);
  router.post("/sql", addMovieSql);

  return router;
};
