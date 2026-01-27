import mongoose from "mongoose";
import { Seat } from "./seat.interface";

export interface SessionDocument extends mongoose.Document {
  movieId: mongoose.Types.ObjectId;
  date: string;
  startTime: string;
  seats: Seat[][];
  price: number;
}
