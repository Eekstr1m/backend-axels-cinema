import { DaySchedule, Seat, Session } from "../types/types.js";

let cachedSchedule: DaySchedule[] | null = null;

const generateSessionsTimes = (): string[] => {
  const times = [];
  const startedTime = 10;
  const endedTime = 20;
  const hourInterval = 2;

  for (let hour = startedTime; hour <= endedTime; hour += hourInterval) {
    times.push(`${hour}:00`);
  }
  return times;
};

const initializeSeats = (): Seat[][] => {
  const rows = 8;
  const seatsPerRow = 10;
  const seats = [];

  for (let row = 1; row <= rows; row++) {
    const rowSeats: Seat[] = [];
    for (let seat = 1; seat <= seatsPerRow; seat++) {
      rowSeats.push({
        row,
        number: seat,
        isBooked: Math.random() > 0.7,
      });
    }
    seats.push(rowSeats);
  }

  return seats;
};

const generateSessions = (date: string): Session[] => {
  const times = generateSessionsTimes();
  return times.map((time) => ({
    id: `${date}-${time}`,
    time,
    seats: initializeSeats(),
  }));
};

const generateAvailableDates = (): DaySchedule[] => {
  const dates: DaySchedule[] = [];
  const today = new Date();
  const daysToShow = 7;

  for (let i = 0; i < daysToShow; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateString = date.toISOString().split("T")[0];

    dates.push({
      date: dateString,
      sessions: generateSessions(dateString),
    });
  }

  return dates;
};

export function getSchedule(): DaySchedule[] {
  if (!cachedSchedule) {
    cachedSchedule = generateAvailableDates();
    console.log("✅ Sessions generated and cached");
  }
  return cachedSchedule;
}

export function clearScheduleCache(): void {
  cachedSchedule = null;
  console.log("🗑️ Sessions cache cleared");
}
