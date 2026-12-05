const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export interface TripDayDate {
  day: number;
  dateISO: string;
  weekdayShort: string;
  weekdayLong: string;
  monthDay: string;
  monthDayLong: string;
  fullLabel: string;
  longLabel: string;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function isValidISODate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE_PATTERN.test(value)) return false;
  return parseISODate(value) !== null;
}

/**
 * Parses a calendar date as UTC noon so adding/subtracting days and formatting
 * stay stable regardless of the machine timezone.
 */
export function parseISODate(value: string | undefined | null): Date | null {
  if (!value || !ISO_DATE_PATTERN.test(value)) return null;
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return toISODate(date) === value ? date : null;
}

export function toISODate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
}

export function getTodayISO(now: Date = new Date()): string {
  return formatLocalISODate(now);
}

function formatLocalISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

export function addDays(value: string, days: number): string {
  const parsed = parseISODate(value);
  if (!parsed) return value;
  return toISODate(new Date(parsed.getTime() + days * MS_PER_DAY));
}

export function getSuggestedStartDate(now: Date = new Date()): string {
  return addDays(getTodayISO(now), 1);
}

export function getNextWeekendStart(now: Date = new Date()): string {
  const day = now.getDay();
  const daysUntilSaturday = (6 - day + 7) % 7 || 7;
  return formatLocalISODate(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday),
  );
}

function buildTripDayDate(day: number, dateISO: string): TripDayDate | null {
  const date = parseISODate(dateISO);
  if (!date) return null;

  const weekdayLong = WEEKDAYS[date.getUTCDay()];
  const monthLong = MONTHS[date.getUTCMonth()];
  const weekdayShort = weekdayLong.slice(0, 3);
  const monthShort = monthLong.slice(0, 3);
  const dateNumber = date.getUTCDate();

  return {
    day,
    dateISO,
    weekdayShort,
    weekdayLong,
    monthDay: `${monthShort} ${dateNumber}`,
    monthDayLong: `${monthLong} ${dateNumber}`,
    fullLabel: `${weekdayShort}, ${monthShort} ${dateNumber}`,
    longLabel: `${weekdayLong}, ${monthLong} ${dateNumber}, ${date.getUTCFullYear()}`,
  };
}

/**
 * Returns one entry per trip day. Returns an empty array when no valid start
 * date is set so callers can simply hide date-aware UI.
 */
export function getTripDayDates(
  startDate: string | undefined,
  durationDays: number,
): TripDayDate[] {
  if (!isValidISODate(startDate)) return [];
  const totalDays = Math.max(1, Math.min(7, Math.round(durationDays || 1)));

  const dates: TripDayDate[] = [];
  for (let day = 1; day <= totalDays; day++) {
    const entry = buildTripDayDate(day, addDays(startDate, day - 1));
    if (entry) dates.push(entry);
  }
  return dates;
}

export function getTripDayDate(
  startDate: string | undefined,
  day: number,
): TripDayDate | null {
  if (!isValidISODate(startDate)) return null;
  return buildTripDayDate(day, addDays(startDate, Math.max(0, day - 1)));
}

export function formatTripDateRange(
  startDate: string | undefined,
  durationDays: number,
): string {
  const dates = getTripDayDates(startDate, durationDays);
  if (dates.length === 0) return "";
  if (dates.length === 1) return dates[0].longLabel;
  const first = dates[0];
  const last = dates[dates.length - 1];
  return `${first.fullLabel} – ${last.fullLabel}`;
}
