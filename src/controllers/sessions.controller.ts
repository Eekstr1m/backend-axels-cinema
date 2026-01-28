import { Request, Response } from "express";
import Sessions from "../models/Sessions";
import { Movie } from "../models/Movies";
import { generateSeats, generateSessionTimes } from "../utils/utils";
import { pool } from "../db/db";
import { RowDataPacket } from "mysql2";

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

export const getSessionsByMovieSql = async (req: Request, res: Response) => {
  try {
    const { movieId } = req.params;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, movie_id, date, start_time FROM sessions WHERE movie_id = ?",
      [movieId],
    );

    const formattedSessions = rows.map((row) => ({
      _id: row.id,
      movieId: row.movie_id,
      date: row.date.toISOString().split("T")[0],
      startTime: row.start_time,
    }));

    res.json(formattedSessions);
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

export const getSessionByDateForMovieSql = async (
  req: Request,
  res: Response,
) => {
  try {
    const { movieId, date } = req.params;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, movie_id, date, start_time FROM sessions WHERE movie_id = ? AND date = ?",
      [movieId, date],
    );

    const formattedSessions = rows.map((row) => ({
      _id: row.id,
      movieId: row.movie_id,
      date: row.date.toISOString().split("T")[0],
      startTime: row.start_time,
    }));

    res.json(formattedSessions);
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

export const getSessionsDatesForMovieSql = async (
  req: Request,
  res: Response,
) => {
  try {
    const { movieId } = req.params;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT DISTINCT date FROM sessions WHERE movie_id = ?",
      [movieId],
    );

    const dates = rows.map((row) => row.date.toISOString().split("T")[0]);

    res.json(dates);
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

export const getSessionByIdSql = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const [sessions] = await pool.query<RowDataPacket[]>(
      `SELECT s.id, s.movie_id, s.date, s.start_time, s.price, 
              m.title as movieTitle
       FROM sessions s
       INNER JOIN movies m ON s.movie_id = m.id
       WHERE s.id = ?`,
      [sessionId],
    );

    if (!sessions || sessions.length === 0) {
      return res.status(404).json({ message: "Session not found" });
    }

    const session = sessions[0];

    const [seats] = await pool.query<RowDataPacket[]>(
      `SELECT \`row_number\`, \`seat_number\`, \`is_booked\` 
       FROM seats 
       WHERE \`session_id\` = ? 
       ORDER BY \`row_number\`, \`seat_number\``,
      [sessionId],
    );

    const seatsGrouped: any[][] = [];
    const seatsByRow = new Map<number, any[]>();

    for (const seat of seats) {
      const rowNum = seat.row_number;
      if (!seatsByRow.has(rowNum)) {
        seatsByRow.set(rowNum, []);
      }
      seatsByRow.get(rowNum)?.push({
        row: seat.row_number,
        number: seat.seat_number,
        isBooked: Boolean(seat.is_booked),
      });
    }

    // Convert Map to array
    for (const [_, rowSeats] of Array.from(seatsByRow.entries()).sort(
      ([a], [b]) => a - b,
    )) {
      seatsGrouped.push(rowSeats);
    }

    const result = {
      _id: session.id,
      movieId: {
        _id: session.movie_id,
        title: session.movieTitle,
      },
      date: session.date,
      startTime: session.start_time,
      price: session.price,
      seats: seatsGrouped,
    };

    res.json(result);
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ message: "Failed to fetch session", error });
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

export const generateSessionsForMoviesSql = async (
  req: Request,
  res: Response,
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [movies]: any = await connection.query(
      "SELECT id, title FROM movies",
    );

    if (!movies || movies.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "No movies found in database" });
    }

    const today = new Date();
    const sessionTimes = generateSessionTimes();
    const PRICE = 10;

    let totalSessionsCreated = 0;
    let totalSeatsCreated = 0;

    for (const movie of movies) {
      for (let i = 0; i < 7; i++) {
        const sessionDate = new Date(today);
        sessionDate.setDate(today.getDate() + i);
        const formatDate = sessionDate.toISOString().split("T")[0];

        for (const time of sessionTimes) {
          const [sessionResult]: any = await connection.query(
            `INSERT INTO sessions (movie_id, date, start_time, price) 
             VALUES (?, ?, ?, ?)`,
            [movie.id, formatDate, time, PRICE],
          );

          const sessionId = sessionResult.insertId;
          totalSessionsCreated++;

          const seats = generateSeats();
          const seatsToInsert = [];

          for (const row of seats) {
            for (const seat of row) {
              seatsToInsert.push([
                sessionId,
                seat.row,
                seat.number,
                seat.isBooked || false,
              ]);
            }
          }

          if (seatsToInsert.length > 0) {
            const placeholders = seatsToInsert
              .map(() => "(?, ?, ?, ?)")
              .join(", ");
            const values = seatsToInsert.flat();

            await connection.query(
              `INSERT INTO seats (\`session_id\`, \`row_number\`, \`seat_number\`, \`is_booked\`) 
               VALUES ${placeholders}`,
              values,
            );
            totalSeatsCreated += seatsToInsert.length;
          }
        }
      }
    }

    await connection.commit();

    res.status(201).json({
      message: "Sessions generated successfully",
      sessionsCreated: totalSessionsCreated,
      seatsCreated: totalSeatsCreated,
    });
  } catch (error: any) {
    await connection.rollback();
    console.error("Error generating sessions:", error);
    res.status(500).json({ message: "Error generating sessions" });
  } finally {
    connection.release();
  }
};
