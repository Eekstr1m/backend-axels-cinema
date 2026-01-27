import { Router } from "express";
import { setBookingInfo } from "../controllers/booking.controller";

export const getBookingRoutes = () => {
  const router = Router();

  router.post("/", setBookingInfo);

  return router;
};
