import { describe, expect, it } from 'vitest';
import {
  anniversaryYears,
  calendarDiff,
  daysInMonth,
  formatDuration,
  formatEventDate,
  formatEventTime,
  formatLargestUnit,
  getCounterParts,
  getElapsed,
  isValidDateString,
  isValidTimeString,
  memoryWallClockMs,
  normalizeTime,
  nowToWallClockMs,
  toWallClockMs,
} from './dateUtils.js';

const at = (date, time = '00:00', seconds = 0) => toWallClockMs(date, time) + seconds * 1000;
const diffOf = (fromDate, fromTime, toDate, toTime, toSeconds = 0) =>
  calendarDiff(at(fromDate, fromTime), at(toDate, toTime, toSeconds));

describe('validation', () => {
  it('accepts real dates, including leap days', () => {
    expect(isValidDateString('2026-10-15')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2000-02-29')).toBe(true);
  });

  it('rejects impossible or malformed dates', () => {
    expect(isValidDateString('2025-02-29')).toBe(false);
    expect(isValidDateString('1900-02-29')).toBe(false);
    expect(isValidDateString('2026-04-31')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('2026-1-1')).toBe(false);
    expect(isValidDateString('')).toBe(false);
    expect(isValidDateString(undefined)).toBe(false);
    expect(isValidDateString('1899-12-31')).toBe(false);
  });

  it('validates and normalizes times', () => {
    expect(isValidTimeString('15:00')).toBe(true);
    expect(isValidTimeString('24:00')).toBe(false);
    expect(isValidTimeString('9:00')).toBe(false);
    expect(normalizeTime('9:05')).toBe('09:05');
    expect(normalizeTime('15:00:00')).toBe('15:00');
    expect(normalizeTime('15:00:00.000')).toBe('15:00');
  });

  it('knows month lengths and leap years', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2025, 1)).toBe(28);
    expect(daysInMonth(2100, 1)).toBe(28);
    expect(daysInMonth(2026, 0)).toBe(31);
    expect(daysInMonth(2026, 3)).toBe(30);
  });
});

describe('calendarDiff', () => {
  it('matches the example from the brief', () => {
    expect(diffOf('2026-10-15', '15:00', '2026-11-20', '22:16', 46)).toEqual({
      years: 0,
      months: 1,
      days: 5,
      hours: 7,
      minutes: 16,
      seconds: 46,
    });
  });

  it('uses real month lengths instead of 30-day months', () => {
    // Jan 15 → Feb 14 is 30 days, not a month.
    expect(diffOf('2026-01-15', '00:00', '2026-02-14', '00:00')).toMatchObject({ months: 0, days: 30 });
    // Feb 15 → Mar 15 is a whole month even though February has 28 days.
    expect(diffOf('2026-02-15', '00:00', '2026-03-15', '00:00')).toMatchObject({ months: 1, days: 0 });
    // Feb 15 → Mar 14 in a non-leap year is 27 days.
    expect(diffOf('2026-02-15', '00:00', '2026-03-14', '00:00')).toMatchObject({ months: 0, days: 27 });
  });

  it('handles leap years', () => {
    expect(diffOf('2024-02-01', '00:00', '2024-03-01', '00:00')).toMatchObject({ months: 1, days: 0 });
    expect(diffOf('2024-02-28', '00:00', '2024-03-01', '00:00')).toMatchObject({ months: 0, days: 2 });
    expect(diffOf('2025-02-28', '00:00', '2025-03-01', '00:00')).toMatchObject({ months: 0, days: 1 });
    expect(diffOf('2024-02-29', '12:00', '2025-02-28', '12:00')).toMatchObject({ years: 1, months: 0, days: 0 });
  });

  it('clamps month-end days sensibly', () => {
    expect(diffOf('2026-01-31', '10:00', '2026-02-28', '10:00')).toMatchObject({ months: 1, days: 0 });
    expect(diffOf('2026-01-31', '10:00', '2026-03-01', '09:00')).toMatchObject({ months: 1, days: 0, hours: 23 });
    expect(diffOf('2026-01-31', '10:00', '2026-02-28', '09:00')).toMatchObject({ months: 0, days: 27, hours: 23 });
  });

  it('crosses year boundaries', () => {
    expect(diffOf('2025-12-31', '23:59', '2026-01-01', '00:00')).toEqual({
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 1,
      seconds: 0,
    });
    expect(diffOf('2020-06-10', '08:30', '2026-12-06', '21:45', 5)).toEqual({
      years: 6,
      months: 5,
      days: 26,
      hours: 13,
      minutes: 15,
      seconds: 5,
    });
  });

  it('is zero for identical instants and rejects reversed ranges', () => {
    expect(diffOf('2026-12-06', '10:00', '2026-12-06', '10:00')).toEqual({
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
    expect(() => calendarDiff(at('2026-12-06'), at('2026-12-05'))).toThrow(RangeError);
  });
});

describe('memoryWallClockMs', () => {
  it('counts a memory without a time from midnight', () => {
    expect(memoryWallClockMs('2026-02-14', '')).toBe(at('2026-02-14', '00:00'));
    expect(memoryWallClockMs('2026-02-14', undefined)).toBe(at('2026-02-14', '00:00'));
    expect(memoryWallClockMs('2026-02-14', '18:30')).toBe(at('2026-02-14', '18:30'));
    expect(memoryWallClockMs('2026-02-30', '')).toBeNull();
  });
});

describe('getElapsed', () => {
  it('counts up for past events', () => {
    const result = getElapsed(at('2026-12-01', '12:00'), at('2026-12-06', '12:00', 30));
    expect(result).toMatchObject({ isFuture: false, days: 5, seconds: 30, totalDays: 5 });
  });

  it('counts down for future events', () => {
    const result = getElapsed(at('2027-02-14', '18:30'), at('2026-12-06', '18:00'));
    expect(result).toMatchObject({ isFuture: true, months: 2, days: 8, hours: 0, minutes: 30 });
  });

  it('switches from countdown to count-up exactly at the event time', () => {
    const event = at('2026-12-06', '20:00');
    expect(getElapsed(event, event - 1000)).toMatchObject({ isFuture: true, seconds: 1 });
    expect(getElapsed(event, event)).toMatchObject({ isFuture: false, seconds: 0 });
    expect(getElapsed(event, event + 1000)).toMatchObject({ isFuture: false, seconds: 1 });
  });

  it('maps the local clock onto the wall-clock timeline', () => {
    const local = new Date(2026, 11, 6, 21, 15, 42, 900).getTime();
    expect(nowToWallClockMs(local)).toBe(at('2026-12-06', '21:15', 42));
  });
});

describe('formatting', () => {
  it('builds counter pills, hiding empty leading years/months', () => {
    const short = getCounterParts({ years: 0, months: 0, days: 0, hours: 3, minutes: 1, seconds: 0 });
    expect(short.map((part) => part.key)).toEqual(['days', 'hours', 'minutes', 'seconds']);
    expect(short[2]).toEqual({ key: 'minutes', value: 1, label: 'minute' });

    const long = getCounterParts({ years: 1, months: 0, days: 2, hours: 0, minutes: 0, seconds: 9 });
    expect(long.map((part) => `${part.value} ${part.label}`)).toEqual([
      '1 year',
      '0 months',
      '2 days',
      '0 hours',
      '0 minutes',
      '9 seconds',
    ]);
  });

  it('writes friendly durations', () => {
    expect(formatDuration({ years: 0, months: 1, days: 5, hours: 7, minutes: 16, seconds: 46 })).toBe(
      '1 month, 5 days, 7 hours, 16 minutes and 46 seconds',
    );
    expect(formatDuration({ years: 0, months: 0, days: 1, hours: 0, minutes: 0, seconds: 0 })).toBe('1 day');
    expect(formatDuration({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 })).toBe('');
    expect(formatLargestUnit({ years: 0, months: 0, days: 3, hours: 4, minutes: 0, seconds: 0 })).toBe('3 days');
    expect(formatLargestUnit({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 12 })).toBe(
      'less than a minute',
    );
  });

  it('formats dates and times without timezone drift', () => {
    expect(formatEventDate('2026-10-15')).toBe('Thu, October 15, 2026');
    expect(formatEventTime('15:00')).toBe('3:00 PM');
    expect(formatEventTime('00:05')).toBe('12:05 AM');
  });

  it('detects anniversaries', () => {
    expect(anniversaryYears('2024-12-06', '2026-12-06')).toBe(2);
    expect(anniversaryYears('2026-12-06', '2026-12-06')).toBe(0);
    expect(anniversaryYears('2024-12-07', '2026-12-06')).toBe(0);
  });
});
