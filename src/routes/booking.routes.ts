import { Router } from "express";
import { setBookingInfo } from "../controllers/booking.controller";

export const getMoviesRoutes = () => {
  const router = Router();

  router.post("/", setBookingInfo);

  return router;
};
