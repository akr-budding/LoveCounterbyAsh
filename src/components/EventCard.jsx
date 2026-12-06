import { memo, useId, useState } from 'react';
import { Calendar, Clock, Pencil, Share2, Trash2 } from 'lucide-react';
import { useNow } from '../hooks/useNow.js';
import { anniversaryYears, formatEventDate, formatEventTime, todayDateString } from '../utils/dateUtils.js';
import Highlight from './Highlight.jsx';
import LiveCounter from './LiveCounter.jsx';
import './EventCard.css';

const LONG_NOTE_CHARS = 220;
const LONG_NOTE_LINES = 4;

function EventNotes({ notes, query }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = notes.length > LONG_NOTE_CHARS || notes.split('\n').length > LONG_NOTE_LINES;
  // While searching, show everything so highlighted matches are never hidden.
  const clamped = isLong && !expanded && !query.trim();

  return (
    <div className="event-notes">
      <p className="event-notes__label">
        <span aria-hidden="true">📝</span> Notes
      </p>
      <p className={`event-notes__text${clamped ? ' is-clamped' : ''}`}>
        <Highlight text={notes} query={query} />
      </p>
      {isLong && !query.trim() && (
        <button type="button" className="event-notes__toggle" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded}>
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

function EventBadges({ event, isFuture }) {
  const today = todayDateString(useNow(60_000));
  const years = isFuture ? 0 : anniversaryYears(event.date, today);
  const isToday = event.date === today;

  if (!isFuture && !isToday && !years) return null;
  return (
    <div className="event-card__badges">
      {isFuture && <span className="badge badge--future">✨ Upcoming</span>}
      {isToday && <span className="badge badge--today">💞 Today</span>}
      {years > 0 && (
        <span className="badge badge--anniversary">
          🎉 {years} {years === 1 ? 'year' : 'years'} today
        </span>
      )}
    </div>
  );
}

/** One memory on the timeline. Memoised: only its LiveCounter ticks every second. */
function EventCard({ event, eventMs, isFuture, query, spotlight, onEdit, onDelete, onShare }) {
  const titleId = useId();
  return (
    <article
      id={`memory-${event.id}`}
      className={`event-card glass-card${isFuture ? ' is-future' : ''}${spotlight ? ' is-spotlight' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="event-card__head">
        <h3 id={titleId} className="event-card__title">
          <Highlight text={event.title} query={query} />
        </h3>
        <EventBadges event={event} isFuture={isFuture} />
      </div>

      <div className="event-card__meta">
        <span className="meta-chip">
          <Calendar size={15} aria-hidden="true" />
          <time dateTime={event.date}>{formatEventDate(event.date)}</time>
        </span>
        {event.time && (
          <span className="meta-chip">
            <Clock size={15} aria-hidden="true" />
            <time dateTime={`${event.date}T${event.time}`}>{formatEventTime(event.time)}</time>
          </span>
        )}
      </div>

      <LiveCounter eventMs={eventMs} />

      {event.notes && <EventNotes notes={event.notes} query={query} />}

      <div className="event-card__actions">
        <button type="button" className="card-action" onClick={() => onEdit(event)} aria-label={`Edit “${event.title}”`}>
          <Pencil size={16} aria-hidden="true" />
          <span>Edit</span>
        </button>
        <button type="button" className="card-action" onClick={() => onShare(event)} aria-label={`Share “${event.title}”`}>
          <Share2 size={16} aria-hidden="true" />
          <span>Share</span>
        </button>
        <button
          type="button"
          className="card-action card-action--danger"
          onClick={() => onDelete(event)}
          aria-label={`Delete “${event.title}”`}
        >
          <Trash2 size={16} aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}

export default memo(EventCard);
