import { Request, Response } from "express";
import Booking from "../models/Booking";
import Sessions from "../models/Sessions";
import { pool } from "../db/db";
import { RowDataPacket } from "mysql2";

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

export const setBookingInfoSql = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();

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

    await connection.beginTransaction();

    const [bookingResult]: any = await connection.query(
      `INSERT INTO bookings 
       (session_id, movie_id, date, time, price_per_seat, total_price, full_name, email, phone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionId,
        movieId,
        date,
        time,
        pricePerSeat,
        totalPrice,
        fullName,
        email,
        phone,
      ],
    );

    const bookingId = bookingResult.insertId;

    if (bookedSeats && bookedSeats.length > 0) {
      for (const seat of bookedSeats) {
        const [seatRows] = await connection.query<RowDataPacket[]>(
          `SELECT id FROM seats 
           WHERE \`session_id\` = ? AND \`row_number\` = ? AND \`seat_number\` = ?`,
          [sessionId, seat.row, seat.number],
        );

        if (seatRows.length === 0) {
          await connection.rollback();
          return res.status(404).json({
            message: `Seat not found: row ${seat.row}, number ${seat.number}`,
          });
        }

        const seatId = seatRows[0].id;

        await connection.query(
          `INSERT INTO booking_seats (booking_id, seat_id) VALUES (?, ?)`,
          [bookingId, seatId],
        );

        await connection.query(
          `UPDATE seats SET \`is_booked\` = true WHERE id = ?`,
          [seatId],
        );
      }
    }

    await connection.commit();

    const [bookings] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM bookings WHERE id = ?`,
      [bookingId],
    );

    const booking = bookings[0];

    res.status(201).json({
      id: booking.id,
      sessionId: booking.session_id,
      movieId: booking.movie_id,
      date: booking.date,
      time: booking.time,
      pricePerSeat: booking.price_per_seat,
      totalPrice: booking.total_price,
      fullName: booking.full_name,
      email: booking.email,
      phone: booking.phone,
      bookedSeats,
      createdAt: booking.created_at,
      updatedAt: booking.updated_at,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error creating booking:", error);
    res.status(500).json({ message: "Failed to add booking" });
  } finally {
    connection.release();
  }
};
