/**
 * Date helpers for LoveCounter.
 *
 * Memories are stored as local "wall-clock" strings — date "YYYY-MM-DD" and
 * time "HH:MM" — exactly as the person typed them. For calculations those
 * wall-clock fields are mapped onto a UTC timeline (Date.UTC), which has no
 * daylight-saving jumps and no timezone offset. That means:
 *   - "3:00 PM on 15 Oct" stays 3:00 PM on 15 Oct, whatever the device timezone.
 *   - Month lengths and leap years come from the real calendar.
 *   - We never call `new Date("YYYY-MM-DD")`, which parses as UTC midnight and
 *     can silently shift the day.
 */

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2999;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const pad2 = (value) => String(value).padStart(2, '0');

/** Number of days in a month (monthIndex is 0-based). Leap-year aware. */
export function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

/** True for a real calendar date such as "2024-02-29" (but not "2025-02-29"). */
export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return (
    year >= MIN_YEAR &&
    year <= MAX_YEAR &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month - 1)
  );
}

/** True for a 24-hour "HH:MM" time. */
export function isValidTimeString(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

/** Some browsers report time inputs as "HH:MM:SS" — keep the "HH:MM" part. */
export function normalizeTime(value) {
  if (typeof value !== 'string') return '';
  const match = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value.trim());
  if (!match) return value.trim();
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

/** Wall-clock date + time → milliseconds on the timezone-free UTC timeline. */
export function toWallClockMs(dateStr, timeStr) {
  if (!isValidDateString(dateStr) || !isValidTimeString(timeStr)) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  return Date.UTC(year, month - 1, day, hours, minutes, 0, 0);
}

/**
 * A memory's moment on the wall-clock timeline. Time is optional: a memory
 * without one counts from the start of its day (midnight).
 */
export function memoryWallClockMs(dateStr, timeStr) {
  return toWallClockMs(dateStr, timeStr ? timeStr : '00:00');
}

/** The device's current local wall-clock time on the same timeline (whole seconds). */
export function nowToWallClockMs(nowMs = Date.now()) {
  const now = new Date(nowMs);
  return Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    0,
  );
}

/** Today's local date as "YYYY-MM-DD". */
export function todayDateString(nowMs = Date.now()) {
  const now = new Date(nowMs);
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** The current local time as "HH:MM". */
export function currentTimeString(nowMs = Date.now()) {
  const now = new Date(nowMs);
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

/** Adds whole months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
function addMonthsClamped(baseMs, months) {
  const base = new Date(baseMs);
  const monthTotal = base.getUTCMonth() + months;
  const year = base.getUTCFullYear() + Math.floor(monthTotal / 12);
  const month = ((monthTotal % 12) + 12) % 12;
  const day = Math.min(base.getUTCDate(), daysInMonth(year, month));
  return Date.UTC(
    year,
    month,
    day,
    base.getUTCHours(),
    base.getUTCMinutes(),
    base.getUTCSeconds(),
    base.getUTCMilliseconds(),
  );
}

/**
 * Exact calendar difference between two wall-clock instants (fromMs <= toMs).
 * Counts whole calendar months first (real month lengths, leap years), then
 * the remaining days, hours, minutes and seconds.
 */
export function calendarDiff(fromMs, toMs) {
  if (toMs < fromMs) throw new RangeError('calendarDiff expects fromMs <= toMs');
  const from = new Date(fromMs);
  const to = new Date(toMs);

  let totalMonths =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  let anchor = addMonthsClamped(fromMs, totalMonths);
  if (anchor > toMs) {
    totalMonths -= 1;
    anchor = addMonthsClamped(fromMs, totalMonths);
  }

  let rest = toMs - anchor;
  const days = Math.floor(rest / DAY);
  rest -= days * DAY;
  const hours = Math.floor(rest / HOUR);
  rest -= hours * HOUR;
  const minutes = Math.floor(rest / MINUTE);
  rest -= minutes * MINUTE;
  const seconds = Math.floor(rest / SECOND);

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days,
    hours,
    minutes,
    seconds,
  };
}

/**
 * Time since (or, for future events, until) an event.
 * Both arguments are wall-clock milliseconds.
 */
export function getElapsed(eventMs, nowWallMs) {
  const isFuture = eventMs > nowWallMs;
  const from = isFuture ? nowWallMs : eventMs;
  const to = isFuture ? eventMs : nowWallMs;
  return {
    isFuture,
    ...calendarDiff(from, to),
    totalMs: to - from,
    totalDays: Math.floor((to - from) / DAY),
  };
}

export const COUNTER_UNITS = [
  { key: 'years', singular: 'year', plural: 'years', shortOne: 'Year', short: 'Years' },
  { key: 'months', singular: 'month', plural: 'months', shortOne: 'Month', short: 'Months' },
  { key: 'days', singular: 'day', plural: 'days', shortOne: 'Day', short: 'Days' },
  { key: 'hours', singular: 'hour', plural: 'hours', shortOne: 'Hour', short: 'Hours' },
  { key: 'minutes', singular: 'minute', plural: 'minutes', shortOne: 'Min', short: 'Mins' },
  { key: 'seconds', singular: 'second', plural: 'seconds', shortOne: 'Sec', short: 'Secs' },
];

const unitLabel = (unit, value) => (value === 1 ? unit.singular : unit.plural);

/** Compact tile label: "Year" / "Years", "Min" / "Mins". */
export const shortUnitLabel = (unit, value) => (value === 1 ? unit.shortOne : unit.short);

/**
 * Pills to display for a live counter. Years appear once there is at least a
 * year, months once there is at least a month; days → seconds always show.
 */
export function getCounterParts(diff) {
  const showYears = diff.years > 0;
  const showMonths = showYears || diff.months > 0;
  return COUNTER_UNITS.filter((unit) => {
    if (unit.key === 'years') return showYears;
    if (unit.key === 'months') return showMonths;
    return true;
  }).map((unit) => ({ key: unit.key, value: diff[unit.key], label: unitLabel(unit, diff[unit.key]) }));
}

/** "1 month, 5 days, 7 hours, 16 minutes and 46 seconds" (zero units skipped). */
export function formatDuration(diff) {
  const parts = COUNTER_UNITS.filter((unit) => diff[unit.key] > 0).map(
    (unit) => `${diff[unit.key]} ${unitLabel(unit, diff[unit.key])}`,
  );
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** The single largest unit, e.g. "3 days" or "5 hours" — for compact hints. */
export function formatLargestUnit(diff) {
  const unit = COUNTER_UNITS.slice(0, 5).find((candidate) => diff[candidate.key] > 0);
  if (!unit) return 'less than a minute';
  return `${diff[unit.key]} ${unitLabel(unit, diff[unit.key])}`;
}

// Formatters read wall-clock values, so they always run in UTC.
const eventDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const eventDateLongFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const eventTimeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
});
const todayFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const dateOnlyMs = (dateStr) => toWallClockMs(dateStr, '00:00');

/** "Thu, October 15, 2026" */
export function formatEventDate(dateStr) {
  const ms = dateOnlyMs(dateStr);
  return ms === null ? dateStr : eventDateFormatter.format(ms);
}

/** "Thursday, October 15, 2026" */
export function formatEventDateLong(dateStr) {
  const ms = dateOnlyMs(dateStr);
  return ms === null ? dateStr : eventDateLongFormatter.format(ms);
}

/** "Oct 15, 2026" */
export function formatShortDate(dateStr) {
  const ms = dateOnlyMs(dateStr);
  return ms === null ? dateStr : shortDateFormatter.format(ms);
}

/** "3:00 PM" */
export function formatEventTime(timeStr) {
  const ms = toWallClockMs('2000-01-01', timeStr);
  return ms === null ? timeStr : eventTimeFormatter.format(ms);
}

/** Today's local date for the header: "Sunday, December 6, 2026" */
export function formatToday(nowMs = Date.now()) {
  return todayFormatter.format(new Date(nowMs));
}

/**
 * Years since the event if today is its anniversary (same month and day,
 * a later year); otherwise 0.
 */
export function anniversaryYears(dateStr, todayStr) {
  if (!isValidDateString(dateStr) || !isValidDateString(todayStr)) return 0;
  if (dateStr.slice(5) !== todayStr.slice(5)) return 0;
  const years = Number(todayStr.slice(0, 4)) - Number(dateStr.slice(0, 4));
  return years > 0 ? years : 0;
}
