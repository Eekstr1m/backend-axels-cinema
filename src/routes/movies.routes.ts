import { Router } from "express";
import { addMovie, getMovies } from "../controllers/movies.controller";

export const getMoviesRoutes = () => {
  const router = Router();

  router.get("/", getMovies);
  router.post("/", addMovie);

  return router;
};
