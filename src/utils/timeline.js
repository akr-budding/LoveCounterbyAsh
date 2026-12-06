import { memoryWallClockMs } from './dateUtils.js';

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'upcoming', label: 'Upcoming' },
];

export const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

export const eventWallMs = (event) => memoryWallClockMs(event.date, event.time) ?? 0;

/** Case-insensitive search across a memory's title and notes. */
export function matchesQuery(event, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return event.title.toLowerCase().includes(needle) || event.notes.toLowerCase().includes(needle);
}

const ascending = (a, b) => a.ms - b.ms || a.event.createdAt - b.event.createdAt;
const descending = (a, b) => b.ms - a.ms || b.event.createdAt - a.event.createdAt;

const toItem = ({ event, isFuture }) => ({ type: 'event', key: event.id, event, isFuture });

/**
 * Filters and orders memories for the timeline, adding section dividers.
 *  - latest / oldest: grouped by year.
 *  - upcoming: future moments first (soonest first), then past memories (newest first).
 */
export function buildTimeline(events, { query = '', sort = 'latest', nowWallMs }) {
  const entries = events
    .filter((event) => matchesQuery(event, query))
    .map((event) => {
      const ms = eventWallMs(event);
      return { event, ms, isFuture: ms > nowWallMs };
    });

  const items = [];

  if (sort === 'upcoming') {
    const future = entries.filter((entry) => entry.isFuture).sort(ascending);
    const past = entries.filter((entry) => !entry.isFuture).sort(descending);

    items.push({ type: 'divider', key: 'divider-upcoming', label: 'Coming up', tone: 'future' });
    if (future.length) items.push(...future.map(toItem));
    else items.push({ type: 'note', key: 'note-no-upcoming', label: 'No upcoming moments yet — give a memory a future date to start a sweet countdown ✨' });

    if (past.length) {
      items.push({ type: 'divider', key: 'divider-past', label: 'Our memories', tone: 'past' });
      items.push(...past.map(toItem));
    }
  } else {
    const ordered = entries.sort(sort === 'oldest' ? ascending : descending);
    let currentYear = null;
    for (const entry of ordered) {
      const year = entry.event.date.slice(0, 4);
      if (year !== currentYear) {
        items.push({ type: 'divider', key: `divider-${year}`, label: year, tone: 'year' });
        currentYear = year;
      }
      items.push(toItem(entry));
    }
  }

  return { items, matchCount: entries.length };
}

/** Earliest past memory (where the story begins) and the next upcoming one. */
export function getStoryHighlights(events, nowWallMs) {
  let first = null;
  let next = null;
  for (const event of events) {
    const ms = eventWallMs(event);
    if (ms <= nowWallMs) {
      if (!first || ms < first.ms) first = { event, ms };
    } else if (!next || ms < next.ms) {
      next = { event, ms };
    }
  }
  return { first, next };
}
