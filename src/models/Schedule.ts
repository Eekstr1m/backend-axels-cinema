import mongoose, { Document } from "mongoose";

// TypeScript interfaces for Mongoose documents
interface ISeat {
  row: number;
  number: number;
  isBooked: boolean;
}

interface ISession {
  id: string;
  time: string;
  totalSeats?: number;
  bookedSeats?: number;
  availableSeats?: number;
  seats: ISeat[][];
}

interface ISchedule extends Document {
  sessionsList: {
    date: string;
    sessions: ISession[];
  }[];
}

const seatSchema = new mongoose.Schema(
  {
    row: { type: Number, required: true },
    number: { type: Number, required: true },
    isBooked: { type: Boolean, default: false },
  },
  { _id: false },
);

const sessionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    time: { type: String, required: true },
    totalSeats: { type: Number },
    bookedSeats: { type: Number },
    availableSeats: { type: Number },
    seats: { type: [[seatSchema]], required: true },
  },
  { _id: false },
);

const scheduleSchema = new mongoose.Schema(
  {
    sessionsList: [
      {
        date: { type: String, required: true, unique: true },
        sessions: [sessionSchema],
      },
    ],
  },
  { timestamps: true },
);

export const Schedule = mongoose.model<ISchedule>("Schedule", scheduleSchema);
