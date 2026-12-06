import { Heart, Hourglass } from 'lucide-react';
import { useNow } from '../hooks/useNow.js';
import { getCounterParts, getElapsed, nowToWallClockMs } from '../utils/dateUtils.js';
import './LiveCounter.css';

/**
 * A live "It's been …" counter for one memory — or a countdown if the moment
 * is still ahead. All counters share one app-wide ticking clock (useNow).
 * `eventMs` is the memory's wall-clock time (see utils/dateUtils.js).
 */
export default function LiveCounter({ eventMs }) {
  const now = useNow(1000);
  const elapsed = getElapsed(eventMs, nowToWallClockMs(now));
  const parts = getCounterParts(elapsed);

  return (
    <div className={`live-counter${elapsed.isFuture ? ' is-future' : ''}`} role="timer" aria-live="off" aria-atomic="true">
      <p className="live-counter__label">
        {elapsed.isFuture ? (
          <>
            <Hourglass size={15} aria-hidden="true" /> Coming up in
          </>
        ) : (
          <>
            <Heart size={15} fill="currentColor" aria-hidden="true" /> It’s been
          </>
        )}
      </p>
      <ul className="live-counter__pills">
        {parts.map((part) => (
          <li key={part.key} className={`counter-pill counter-pill--${part.key}`}>
            {/* Keyed by value, so each change replays the little "tick" pop. */}
            <strong key={part.value} className="counter-pill__value">
              {part.value}
            </strong>
            <span className="counter-pill__unit">{part.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
