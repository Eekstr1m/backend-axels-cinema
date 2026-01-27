import { Request, Response } from "express";
import Booking from "../models/Booking";
import Sessions from "../models/Sessions";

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
      pricePerSeat,
      totalPrice,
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
      pricePerSeat,
      totalPrice,
      fullName,
      email,
      phone,
    });

    const savedBooking = await newBooking.save();

    if (!savedBooking) {
      return res.status(500).json({ message: "Failed to save booking" });
    }

    // Update session seats
    const session = await Sessions.findById(sessionId);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    // Update the booked seats in the session
    bookedSeats.forEach((bookedSeat: { row: number; number: number }) => {
      const seat = session.seats[bookedSeat.row - 1]?.find(
        (s) => s.number === bookedSeat.number,
      );
      if (seat) {
        seat.isBooked = true;
      }
    });

    const savedSession = await session.save();

    if (!savedSession) {
      return res
        .status(500)
        .json({ message: "Failed to update session seats" });
    }

    res.status(201).json(savedBooking);
  } catch (error) {
    res.status(500).json({ message: "Failed to add booking" });
  }
};
