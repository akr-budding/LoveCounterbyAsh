import { Heart, Sparkles } from 'lucide-react';
import { eventWallMs } from '../utils/timeline.js';
import EventCard from './EventCard.jsx';
import './EventTimeline.css';

/** The vertical timeline of memories, with year / section markers. */
export default function EventTimeline({ items, query, spotlightId, onEdit, onDelete, onShare }) {
  return (
    <ol className="timeline" aria-label="Memories">
      {items.map((item, index) => {
        if (item.type === 'divider') {
          return (
            <li key={item.key} className={`timeline__divider timeline__divider--${item.tone}`}>
              <span>{item.label}</span>
            </li>
          );
        }
        if (item.type === 'note') {
          return (
            <li key={item.key} className="timeline__note">
              {item.label}
            </li>
          );
        }
        return (
          <li
            key={item.key}
            className={`timeline__item${item.isFuture ? ' is-future' : ''}`}
            style={{ '--stagger': Math.min(index, 8) }}
          >
            <span className="timeline__dot" aria-hidden="true">
              {item.isFuture ? <Sparkles size={13} /> : <Heart size={12} fill="currentColor" />}
            </span>
            <EventCard
              event={item.event}
              eventMs={eventWallMs(item.event)}
              isFuture={item.isFuture}
              query={query}
              spotlight={item.event.id === spotlightId}
              onEdit={onEdit}
              onDelete={onDelete}
              onShare={onShare}
            />
          </li>
        );
      })}
    </ol>
  );
}
