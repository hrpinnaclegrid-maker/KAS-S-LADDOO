/**
 * Centralized booking cut-off & dispatch policies for KAS Nourish & Nurture Foods.
 *
 * - Consultations: Minimum 24-hour advance booking required (no instant / same-day booking).
 * - Laddu Orders: Freshly handcrafted to order with a 24-hour preparation/dispatch window
 *   (no instant / same-day dispatch). Daily order cut-off is 12:00 PM (1200 hrs IST).
 */

export const ORDER_CUTOFF_HOUR_IST = 12; // 12:00 PM (1200 hrs IST)
export const ORDER_DISPATCH_HOURS = 24;
export const CONSULTATION_CUTOFF_HOURS = 24;
export const ORDER_DISPATCH_SHORT_NOTICE =
  "Daily Cut-Off: 12:00 PM (1200 hrs IST) • Freshly prepared & dispatched within 24 hrs (No instant booking)";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MS_PER_HOUR = 60 * 60 * 1000;

/** Returns current calendar/clock parts in IST (UTC+05:30). */
export function getISTParts(date: Date = new Date()) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1, // 1-12
    day: ist.getUTCDate(),
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Formats a Date's IST calendar date as YYYY-MM-DD. */
export function toISTDateISO(date: Date): string {
  const { year, month, day } = getISTParts(date);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/**
 * Maps a consultation slot label to its start hour in IST (24h).
 * Defaults to 10 (Morning) if unrecognized.
 */
export function getConsultationSlotStartHour(preferredTime?: string): number {
  if (!preferredTime) return 10;
  const lower = preferredTime.toLowerCase();
  if (lower.includes("afternoon") || lower.includes("02:00 pm")) return 14;
  if (lower.includes("evening") || lower.includes("05:00 pm")) return 17;
  return 10;
}

/**
 * Returns the earliest selectable YYYY-MM-DD date in IST that has at least one
 * consultation slot >= 24 hours from `now`.
 */
export function getMinConsultationDateISO(now: Date = new Date()): string {
  const minTimestamp = now.getTime() + CONSULTATION_CUTOFF_HOURS * MS_PER_HOUR;
  const candidate = new Date(minTimestamp);
  const candidateISO = toISTDateISO(candidate);

  // If even the latest slot (17:00 IST) on candidateISO is < 24h away, advance by 1 day.
  const latestSlotCheck = isConsultationSlotAllowed(
    candidateISO,
    "Evening (05:00 PM - 07:00 PM IST)",
    now
  );
  if (!latestSlotCheck.allowed) {
    const nextDay = new Date(candidate.getTime() + 24 * MS_PER_HOUR);
    return toISTDateISO(nextDay);
  }

  return candidateISO;
}

/**
 * Validates whether a consultation date + time slot satisfies the 24-hour
 * advance booking cut-off (no instant / same-day booking).
 */
export function isConsultationSlotAllowed(
  preferredDate: string,
  preferredTime?: string,
  now: Date = new Date()
): { allowed: boolean; reason?: string; minDateISO: string } {
  const minDateISO = toISTDateISO(new Date(now.getTime() + CONSULTATION_CUTOFF_HOURS * MS_PER_HOUR));

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(preferredDate.trim());
  if (!match) {
    return {
      allowed: false,
      reason: "Please select a valid consultation date.",
      minDateISO,
    };
  }

  const slotHour = getConsultationSlotStartHour(preferredTime);
  const isoTimestamp = `${preferredDate.trim()}T${pad2(slotHour)}:00:00+05:30`;
  const slotDate = new Date(isoTimestamp);

  if (Number.isNaN(slotDate.getTime())) {
    return {
      allowed: false,
      reason: "Please select a valid consultation date.",
      minDateISO,
    };
  }

  const diffMs = slotDate.getTime() - now.getTime();
  if (diffMs < CONSULTATION_CUTOFF_HOURS * MS_PER_HOUR) {
    return {
      allowed: false,
      reason:
        "Consultations require at least 24 hours advance notice. Instant or same-day bookings are not available.",
      minDateISO,
    };
  }

  return { allowed: true, minDateISO };
}

/**
 * Computes current laddu order cut-off status and dispatch timeline message in IST.
 */
export function getOrderDispatchInfo(now: Date = new Date()) {
  const { hour } = getISTParts(now);
  const isBeforeCutoff = hour < ORDER_CUTOFF_HOUR_IST;

  return {
    isBeforeCutoff,
    cutoffTimeLabel: "12:00 PM (1200 hrs IST)",
    dispatchWindowLabel: "Within 24 Hours",
    shortNotice: ORDER_DISPATCH_SHORT_NOTICE,
    dynamicStatusMessage: isBeforeCutoff
      ? "Order before 12:00 PM IST today for fresh batch preparation and dispatch within 24 hours."
      : "Today's 12:00 PM (1200 hrs) IST cut-off has passed. Your order will be freshly prepared in tomorrow's batch and dispatched within 24–48 hours.",
  };
}
