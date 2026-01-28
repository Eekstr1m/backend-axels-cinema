import { Router } from "express";
import {
  setBookingInfo,
  setBookingInfoSql,
} from "../controllers/booking.controller";

export const getBookingRoutes = () => {
  const router = Router();

  router.post("/", setBookingInfo);
  router.post("/sql", setBookingInfoSql);

  return router;
};
