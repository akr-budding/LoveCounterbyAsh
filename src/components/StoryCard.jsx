import { CalendarClock, Infinity as InfinityIcon } from 'lucide-react';
import { useNow } from '../hooks/useNow.js';
import {
  COUNTER_UNITS,
  formatLargestUnit,
  formatShortDate,
  getElapsed,
  nowToWallClockMs,
  pad2,
  shortUnitLabel,
} from '../utils/dateUtils.js';
import { getStoryHighlights } from '../utils/timeline.js';
import { SparkleShape } from './Illustrations.jsx';
import './StoryCard.css';

const CLOCK_UNITS = new Set(['hours', 'minutes', 'seconds']);

/** Big ticking tiles: years → seconds since the story began. */
function StoryCounter({ eventMs }) {
  const now = useNow(1000);
  const elapsed = getElapsed(eventMs, nowToWallClockMs(now));
  return (
    <ul className="story-counter" role="timer" aria-live="off" aria-label="Time since our story began">
      {COUNTER_UNITS.map((unit) => {
        const value = elapsed[unit.key];
        return (
          <li key={unit.key} className={`story-tile story-tile--${unit.key}`}>
            <strong key={value} className="story-tile__value">
              {CLOCK_UNITS.has(unit.key) ? pad2(value) : value}
            </strong>
            <span className="story-tile__unit">{shortUnitLabel(unit, value)}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * "Our story so far": a live counter from the earliest memory, plus a few
 * sweet stats. Re-renders once a minute; only the tiles tick every second.
 */
export default function StoryCard({ events }) {
  const minute = useNow(60_000);
  const nowWall = nowToWallClockMs(minute);
  const { first, next } = getStoryHighlights(events, nowWall);
  const daysTogether = first ? getElapsed(first.ms, nowWall).totalDays : 0;
  const nextIn = next ? formatLargestUnit(getElapsed(next.ms, nowWall)) : null;

  return (
    <section className="story-card glass-card" aria-labelledby="story-heading">
      <div className="story-card__stars" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <SparkleShape key={index} className={`story-card__star story-card__star--${index + 1}`} />
        ))}
      </div>

      <p className="eyebrow">
        <InfinityIcon size={16} aria-hidden="true" /> Our little universe
      </p>
      <h2 id="story-heading" className="story-card__title">
        Our story so far
      </h2>

      {first ? (
        <>
          <p className="story-card__since">
            Since <strong>“{first.event.title}”</strong> · {formatShortDate(first.event.date)}
          </p>
          <StoryCounter eventMs={first.ms} />
        </>
      ) : (
        <p className="story-card__empty">
          Our story begins with the very first memory. Add a moment from the past and watch the love counter come alive 💗
        </p>
      )}

      <dl className="story-stats">
        <div className="story-stat">
          <dt>Memories</dt>
          <dd>{events.length}</dd>
        </div>
        <div className="story-stat">
          <dt>Days of us</dt>
          <dd>{daysTogether.toLocaleString('en-US')}</dd>
        </div>
        <div className="story-stat story-stat--wide">
          <dt>
            <CalendarClock size={14} aria-hidden="true" /> Next little moment
          </dt>
          <dd>
            {next ? (
              <>
                <span className="story-stat__next-title">{next.event.title}</span>
                <span className="story-stat__next-when">in {nextIn}</span>
              </>
            ) : (
              <span className="story-stat__muted">Nothing planned yet — dream something up ✨</span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
