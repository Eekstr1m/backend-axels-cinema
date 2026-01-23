import express from "express";
import { connectDB } from "./src/db/db.js";
import { Schedule } from "./src/models/Schedule.js";
import { getSchedule } from "./src/utils/sessionsCache.js";

const app = express();

// Connect to MongoDB
connectDB();

app.get("/", async (req, res) => {
  res.json({ message: "Cinema API Server" });
});

app.get("/load-sessions", async (req, res) => {
  try {
    const schedule = getSchedule();

    // Add seat statistics to each session
    const scheduleWithStats = schedule.map((day) => ({
      ...day,
      sessions: day.sessions.map((session) => {
        const totalSeats = session.seats.flat().length;
        const bookedSeats = session.seats
          .flat()
          .filter((s) => s.isBooked).length;
        const availableSeats = totalSeats - bookedSeats;
        return {
          ...session,
          totalSeats,
          bookedSeats,
          availableSeats,
        };
      }),
    }));

    await Schedule.deleteMany({});

    const saveSchedule = new Schedule({
      sessionsList: scheduleWithStats,
    });
    await saveSchedule.save();

    res.json({ message: "Sessions loaded successfully" });
  } catch (error) {
    console.error("Error loading sessions:", error);
    res.status(500).json({ error: "Error loading sessions" });
  }
});

app.get("/sessions", async (req, res) => {
  const schedule = await Schedule.find();

  const response = {
    sessionsList: schedule,
  };
  res.json(response);
});

app.get("/sessions/:sessionId", async (req, res) => {
  try {
    const sessionId = decodeURIComponent(req.params.sessionId);

    // Parse sessionId to get date and time
    // Format: "2026-01-13-10:00"
    const match = sessionId.match(/^(\d{4}-\d{2}-\d{2})-(\d{1,2}:\d{2})$/);

    if (!match) {
      res.status(400).json({ error: "Invalid session ID format" });
      return;
    }

    const [, date, time] = match;

    const daySchedule = await Schedule.findOne({
      sessionsList: { $elemMatch: { date } },
    });

    if (!daySchedule) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    const session = daySchedule.sessionsList.find((s) => s.date === date);

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    const sessionData = session.sessions.find((s) => s.time === time);

    if (!sessionData) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    // Calculate seat statistics
    const totalSeats = sessionData.seats.flat().length;
    const bookedSeats = sessionData.seats
      .flat()
      .filter((s) => s.isBooked).length;
    const availableSeats = totalSeats - bookedSeats;

    const sessionDetails = {
      sessionId: sessionData.id,
      date,
      time: sessionData.time,
      totalSeats,
      bookedSeats,
      availableSeats,
      seats: sessionData.seats,
    };

    res.json(sessionDetails);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Database error" });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Cinema API Server running on PORT:${PORT}`);
});
