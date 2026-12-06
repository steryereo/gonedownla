import { format, isValid, isWithinInterval, parse } from "date-fns";
import { utcToZonedTime } from "date-fns-tz";

import type { LiftStatus } from "@/lib/getStatus";

const TAHOE_TIMEZONE = "America/Los_Angeles";

// Used when the feed's hours for today are missing or can't be parsed
const DEFAULT_OPEN = "8:45 AM";
const DEFAULT_CLOSE = "4:00 PM";

type Day = keyof LiftStatus["Hours"];

function getTimeInTahoe(date: Date) {
  return utcToZonedTime(date.toISOString(), TAHOE_TIMEZONE);
}

// Parses feed times like "8:45 AM" onto the given day
function parseClockTime(value: string | undefined, day: Date): Date | null {
  if (!value) return null;

  const time = parse(value.trim(), "h:mm a", day);
  return isValid(time) ? time : null;
}

export interface PlannedHours {
  /** e.g. "8:45 AM" */
  open: string;
  /** e.g. "4:00 PM" */
  close: string;
  /** false when the feed's hours were missing/unusable and defaults were used */
  fromFeed: boolean;
  closedForSeason: boolean;
}

// The lift's planned hours for the Tahoe calendar day containing `now`
export function getPlannedHours(
  now: Date,
  status?: Pick<LiftStatus, "Hours" | "StatusEnglish"> | null,
): PlannedHours {
  const nowLocal = getTimeInTahoe(now);
  const day = format(nowLocal, "EEEE") as Day;
  const hours = status?.Hours?.[day];
  const closedForSeason = status?.StatusEnglish === "closed_for_season";

  const open = parseClockTime(hours?.Open, nowLocal);
  const close = parseClockTime(hours?.Close, nowLocal);

  if (!open || !close || close <= open) {
    return {
      open: DEFAULT_OPEN,
      close: DEFAULT_CLOSE,
      fromFeed: false,
      closedForSeason,
    };
  }

  return {
    open: hours!.Open.trim(),
    close: hours!.Close.trim(),
    fromFeed: true,
    closedForSeason,
  };
}

export function isWithinOperatingHours(
  now: Date,
  status: Pick<LiftStatus, "Hours" | "StatusEnglish">,
): boolean {
  const planned = getPlannedHours(now, status);
  if (planned.closedForSeason) return false;

  if (!planned.fromFeed) {
    const day = format(getTimeInTahoe(now), "EEEE") as Day;
    console.warn("Unusable operating hours from feed, using default", {
      day,
      hours: status.Hours?.[day],
    });
  }

  const nowLocal = getTimeInTahoe(now);
  const open = parseClockTime(planned.open, nowLocal)!;
  const close = parseClockTime(planned.close, nowLocal)!;

  return isWithinInterval(nowLocal, { start: open, end: close });
}
