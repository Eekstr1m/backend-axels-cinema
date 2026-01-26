import mongoose from "mongoose";
import { MovieDocument } from "../types/movie.interface";

const moviesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    posterUrl: {
      type: String,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    genres: {
      type: [String],
      required: true,
    },
    releaseDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

export const Movie = mongoose.model<MovieDocument>("Movie", moviesSchema);
