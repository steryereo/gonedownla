import { formatInTimeZone } from "date-fns-tz";

export const TAHOE_TZ = "America/Los_Angeles";

export function formatTahoe(date: Date | string, fmt: string) {
  return formatInTimeZone(new Date(date), TAHOE_TZ, fmt);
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
