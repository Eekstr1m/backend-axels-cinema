import mongoose from "mongoose";
import { seatSchema } from "./Seat";
import { BookingDocument } from "../types/booking.interface";

const bookingSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    bookedSeats: {
      type: [[seatSchema]],
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    pricePerSeat: {
      type: Number,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model<BookingDocument>("Booking", bookingSchema);
