import mongoose from "mongoose";

const seatSchema = new mongoose.Schema({
  row: { type: Number, required: true },
  number: { type: Number, required: true },
  isBooked: { type: Boolean, default: false },
});

const sessionDetailsSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    totalSeats: { type: Number, required: true },
    bookedSeats: { type: Number, required: true },
    availableSeats: { type: Number, required: true },
    seats: [[seatSchema]],
  },
  { timestamps: true },
);

sessionDetailsSchema.index({ date: 1 });
sessionDetailsSchema.index({ sessionId: 1 });

export const SessionDetailsModel = mongoose.model(
  "SessionDetails",
  sessionDetailsSchema,
);
