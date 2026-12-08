import { format } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

export const TAHOE_TZ = "America/Los_Angeles";

const DAY_KEY = "yyyy-MM-dd"; // 2026-12-07
const SHORT_DAY = "EEE, MMM d"; // Mon, Dec 7
const MONTH_DAY = "MMM d"; // Dec 7
const FULL_DATE = "MMM d, yyyy"; // Dec 7, 2026

export function formatTahoe(date: Date | string, fmt: string) {
  return formatInTimeZone(new Date(date), TAHOE_TZ, fmt);
}

// Calendar days (a Date standing for a whole day, such as one built from a
// day key). These format the date as is, with no time zone shift.
export function formatDayKey(date: Date) {
  return format(date, DAY_KEY);
}

export function formatShortDay(date: Date) {
  return format(date, SHORT_DAY);
}

export function formatMonthDay(date: Date) {
  return format(date, MONTH_DAY);
}

// Timestamps, shown as the date it was in Tahoe at that moment
export function tahoeDayKey(date: Date | string) {
  return formatTahoe(date, DAY_KEY);
}

export function formatTahoeFullDate(date: Date | string) {
  return formatTahoe(date, FULL_DATE);
}

// Minutes since local midnight in Tahoe
export function tahoeMinutes(date: Date | string) {
  const [h, m] = formatTahoe(date, "H:m").split(":").map(Number);
  return h * 60 + m;
}

// "8:45 AM" -> 525
export function clockToMinutes(value: string) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*([AP]M)$/i);
  if (!match) return null;
  let h = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") h += 12;
  return h * 60 + Number(match[2]);
}

export function percent(numerator: number, denominator: number): number | null {
  if (!denominator) return null;
  return Math.round((numerator / denominator) * 100);
}

// Season = Nov 1 onward (a rough stand-in for opening day). Outside Nov–Jun
// this returns the start of the season that just ended.
export function seasonStart(now: Date): Date {
  const year = Number(formatTahoe(now, "yyyy"));
  const month = Number(formatTahoe(now, "M"));
  const startYear = month >= 11 ? year : year - 1;
  // Midnight Nov 1 is always still daylight time (UTC-7) in Tahoe
  return new Date(`${startYear}-11-01T00:00:00-07:00`);
}
