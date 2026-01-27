import mongoose from "mongoose";
import { seatSchema } from "./Seat";
import { SessionDocument } from "../types/sessions.interface";

const sessionSchema = new mongoose.Schema({
  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Movie",
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  seats: {
    type: [[seatSchema]],
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
});

export default mongoose.model<SessionDocument>("Session", sessionSchema);
