import mongoose from "mongoose";

export const seatSchema = new mongoose.Schema(
  {
    row: {
      type: Number,
      required: true,
    },
    number: {
      type: Number,
      required: true,
    },
    isBooked: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);
