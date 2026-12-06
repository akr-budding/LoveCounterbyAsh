import { describe, expect, it } from 'vitest';
import { toWallClockMs } from './dateUtils.js';
import { buildTimeline, getStoryHighlights, matchesQuery } from './timeline.js';

const make = (id, title, date, time = '12:00', notes = '') => ({
  id,
  title,
  date,
  time,
  notes,
  createdAt: 0,
  updatedAt: 0,
});

const events = [
  make('meet', 'First Meet', '2025-10-15', '15:00', 'Outside her tuition. Accepted my rose.'),
  make('date', 'First Date', '2025-11-02', '19:30', 'Coffee and long talks'),
  make('trip', 'Our Trip', '2027-01-20', '08:00', 'Mountains!'),
  make('anniv', 'Anniversary', '2026-12-20', '00:00'),
  make('ring', 'Promise Ring', '2026-03-14', '20:00'),
];

const now = toWallClockMs('2026-12-06', '12:00');
const titlesOf = (items) => items.filter((item) => item.type === 'event').map((item) => item.event.id);
const labelsOf = (items) => items.filter((item) => item.type === 'divider').map((item) => item.label);

describe('matchesQuery', () => {
  it('searches titles and notes case-insensitively', () => {
    expect(matchesQuery(events[0], 'rose')).toBe(true);
    expect(matchesQuery(events[0], 'FIRST')).toBe(true);
    expect(matchesQuery(events[0], 'coffee')).toBe(false);
    expect(matchesQuery(events[0], '   ')).toBe(true);
  });
});

describe('buildTimeline', () => {
  it('orders latest first with year dividers', () => {
    const { items, matchCount } = buildTimeline(events, { sort: 'latest', nowWallMs: now });
    expect(matchCount).toBe(5);
    expect(titlesOf(items)).toEqual(['trip', 'anniv', 'ring', 'date', 'meet']);
    expect(labelsOf(items)).toEqual(['2027', '2026', '2025']);
  });

  it('orders oldest first', () => {
    const { items } = buildTimeline(events, { sort: 'oldest', nowWallMs: now });
    expect(titlesOf(items)).toEqual(['meet', 'date', 'ring', 'anniv', 'trip']);
  });

  it('puts upcoming moments first, soonest first, then past memories', () => {
    const { items } = buildTimeline(events, { sort: 'upcoming', nowWallMs: now });
    expect(titlesOf(items)).toEqual(['anniv', 'trip', 'ring', 'date', 'meet']);
    expect(labelsOf(items)).toEqual(['Coming up', 'Our memories']);
    expect(items.find((item) => item.key === 'anniv').isFuture).toBe(true);
    expect(items.find((item) => item.key === 'ring').isFuture).toBe(false);
  });

  it('sorts a memory without a time as the start of its day', () => {
    const sameDay = [make('evening', 'Dinner', '2026-03-14', '20:00'), make('allday', 'Our day', '2026-03-14', '')];
    const { items } = buildTimeline(sameDay, { sort: 'oldest', nowWallMs: now });
    expect(titlesOf(items)).toEqual(['allday', 'evening']);
  });

  it('explains when nothing is upcoming', () => {
    const past = events.filter((event) => event.date < '2026-12-06');
    const { items } = buildTimeline(past, { sort: 'upcoming', nowWallMs: now });
    expect(items[1].type).toBe('note');
  });

  it('filters by search query', () => {
    const { items, matchCount } = buildTimeline(events, { query: 'first', sort: 'latest', nowWallMs: now });
    expect(matchCount).toBe(2);
    expect(titlesOf(items)).toEqual(['date', 'meet']);
  });
});

describe('getStoryHighlights', () => {
  it('finds where the story began and what comes next', () => {
    const { first, next } = getStoryHighlights(events, now);
    expect(first.event.id).toBe('meet');
    expect(next.event.id).toBe('anniv');
  });

  it('handles an empty list', () => {
    expect(getStoryHighlights([], now)).toEqual({ first: null, next: null });
  });
});
