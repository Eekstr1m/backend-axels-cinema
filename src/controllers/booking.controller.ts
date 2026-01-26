import { Request, Response } from "express";
import Booking from "../models/Booking";

export const setBookingInfo = async (req: Request, res: Response) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "No booking data provided" });
    }

    const {
      sessionId,
      movieId,
      date,
      bookedSeats,
      time,
      price,
      fullName,
      email,
      phone,
    } = req.body;

    const newBooking = new Booking({
      sessionId,
      movieId,
      date,
      bookedSeats,
      time,
      price,
      fullName,
      email,
      phone,
    });

    await newBooking.save();
    res.status(201).json(newBooking);
  } catch (error) {
    res.status(500).json({ message: "Failed to add booking" });
  }
};
