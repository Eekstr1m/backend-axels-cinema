import mongoose from "mongoose";
import { Seat } from "./seat.interface";

export interface BookingDocument extends mongoose.Document {
  sessionId: mongoose.Types.ObjectId;
  movieId: mongoose.Types.ObjectId;
  date: string;
  bookedSeats: Seat[][];
  time: string;
  pricePerSeat: number;
  totalPrice: number;
  fullName: string;
  email: string;
  phone: string;
}
