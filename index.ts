import http from "http";
import { getSchedule } from "./sessionsCache.js";
import { SessionsListResponse, SessionDetails } from "./types.js";

const server = http.createServer((req, res) => {
  // Set CORS and JSON headers
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");

  if (req.method === "GET" && req.url === "/") {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: "Cinema API Server" }));
    return;
  }

  // GET /sessions - list all sessions
  if (req.method === "GET" && req.url === "/sessions") {
    const schedule = getSchedule();
    const response: SessionsListResponse = {
      sessionsList: schedule,
    };
    res.statusCode = 200;
    res.end(JSON.stringify(response));
    return;
  }

  // GET /sessions/:sessionId - get session details
  const sessionMatch = req.url?.match(/^\/sessions\/([^/?]+)$/);
  if (req.method === "GET" && sessionMatch) {
    const sessionId = decodeURIComponent(sessionMatch[1]);

    // Parse sessionId to get date and time
    // Format: "2026-01-13-10:00"
    const match = sessionId.match(/^(\d{4}-\d{2}-\d{2})-(\d{1,2}:\d{2})$/);

    if (!match) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "Invalid session ID format" }));
      return;
    }

    const [, date, time] = match;

    // Get cached schedule
    const schedule = getSchedule();
    const daySchedule = schedule.find((d) => d.date === date);

    if (!daySchedule) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Session not found" }));
      return;
    }

    const session = daySchedule.sessions.find((s) => s.id === sessionId);

    if (!session) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Session not found" }));
      return;
    }

    // Calculate seat statistics
    const totalSeats = session.seats.flat().length;
    const bookedSeats = session.seats.flat().filter((s) => s.isBooked).length;
    const availableSeats = totalSeats - bookedSeats;

    const sessionDetails: SessionDetails = {
      sessionId: session.id,
      date,
      time: session.time,
      totalSeats,
      bookedSeats,
      availableSeats,
      seats: session.seats,
    };

    res.statusCode = 200;
    res.end(JSON.stringify(sessionDetails));
    return;
  }

  // 404 for unknown routes
  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Not found" }));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Cinema API Server running on PORT:${PORT}`);
});
