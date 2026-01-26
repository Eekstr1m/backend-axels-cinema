import mongoose from "mongoose";

export interface MovieDocument extends mongoose.Document {
  title: string;
  description: string;
  posterUrl: string;
  duration: number;
  genres: string[];
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddMovie {
  title: string;
  description: string;
  posterUrl?: string;
  duration: number;
  genres: string[];
  releaseDate: string;
}
