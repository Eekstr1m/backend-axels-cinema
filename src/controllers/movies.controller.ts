import { Request, Response } from "express";
import { Movie } from "../models/Movies";
import { AddMovie } from "../types/movie.interface";
import { RequestWithBody } from "../types/ReqResTypes";
import { pool } from "../db/db";
import { RowDataPacket } from "mysql2";

export const getMovies = async (req: Request, res: Response) => {
  try {
    const movies = await Movie.find();
    res.status(200).json(movies);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch movies" });
  }
};

export const getMoviesSql = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM movies");

    const formattedRows = rows.map((row) => ({
      _id: row.id,
      title: row.title,
      description: row.description,
      posterUrl: row.poster_url,
      duration: row.duration,
      genres: row.genres,
      releaseDate: row.release_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.status(200).json(formattedRows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch movies" });
  }
};

export const addMovieSql = async (
  req: RequestWithBody<AddMovie>,
  res: Response,
) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "No movie data provided" });
    }

    const { title, description, posterUrl, duration, genres, releaseDate } =
      req.body;

    const [result]: any = await pool.query(
      `INSERT INTO movies 
       (title, description, poster_url, duration, genres, release_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        posterUrl || null,
        duration,
        genres ? JSON.stringify(genres) : null,
        releaseDate || null,
      ],
    );

    res.status(201).json({
      id: result.insertId,
      message: "Movie created successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create movie" });
  }
};

export const addMovie = async (
  req: RequestWithBody<AddMovie>,
  res: Response,
) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "No movie data provided" });
    }

    const { title, description, posterUrl, duration, genres, releaseDate } =
      req.body;

    const posterUrlPlaceholder =
      "https://plus.unsplash.com/premium_photo-1710961232986-36cead00da3c?q=80&w=784&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

    const newMovie = new Movie({
      title,
      description,
      posterUrl: posterUrl || posterUrlPlaceholder,
      duration,
      genres,
      releaseDate: new Date(releaseDate),
    });

    await newMovie.save();
    res.status(201).json(newMovie);
  } catch (error) {
    res.status(500).json({ message: "Failed to add movie" });
  }
};
