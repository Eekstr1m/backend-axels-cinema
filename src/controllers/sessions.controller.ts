import { Request, Response } from "express";
import Sessions from "../models/Sessions";
import { Movie } from "../models/Movies";
import { generateSeats, generateSessionTimes } from "../utils/utils";

export const getSessions = async (req: Request, res: Response) => {
  try {
    const sessions = await Sessions.find().populate("movieId");
    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sessions" });
  }
};

export const getSessionsByMovie = async (req: Request, res: Response) => {
  try {
    const { movieId } = req.params;

    const sessions = await Sessions.find({ movieId }).select("-seats -price");

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sessions" });
  }
};

export const getSessionByDateForMovie = async (req: Request, res: Response) => {
  try {
    const { movieId, date } = req.params;

    const sessions = await Sessions.find({
      movieId,
      date,
    }).select("-seats -price");

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sessions" });
  }
};

export const getSessionsDatesForMovie = async (req: Request, res: Response) => {
  try {
    const { movieId } = req.params;

    const sessions = await Sessions.find({ movieId }).select("date -_id");

    const uniqueDates = Array.from(
      new Set(sessions.map((session) => session.date)),
    );

    res.json(uniqueDates);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sessions dates" });
  }
};

export const getSessionById = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = await Sessions.findById(sessionId).populate({
      path: "movieId",
      select: "title",
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch session" });
  }
};

export const generateSessionsForMovies = async (
  req: Request,
  res: Response,
) => {
  try {
    const movies = await Movie.find();
    const sessions = [];

    const today = new Date();
    const sessionTimes = generateSessionTimes();

    const PRICE = 10;

    for (const movie of movies) {
      for (let i = 0; i < 7; i++) {
        const sessionDate = new Date(today);
        sessionDate.setDate(today.getDate() + i);
        const formatDate = sessionDate.toISOString().split("T")[0];

        for (const time of sessionTimes) {
          const session = new Sessions({
            movieId: movie._id,
            date: formatDate,
            startTime: time,
            seats: generateSeats(),
            price: PRICE,
          });
          sessions.push(session);
        }
      }
    }

    await Sessions.insertMany(sessions);
    res
      .status(201)
      .json({ message: "Sessions generated successfully", sessions });
  } catch (error: any) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error generating sessions", error: error.message });
  }
};
