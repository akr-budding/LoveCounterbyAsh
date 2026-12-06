import { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { REMINDERS } from '../config.js';
import { useNow } from '../hooks/useNow.js';
import './LittleReminder.css';

const ROTATE_EVERY_MS = 9000;

/** ✨ A soft, rotating love note. Uses the shared clock, so no extra timers. */
export default function LittleReminder() {
  const slot = useNow(ROTATE_EVERY_MS) / ROTATE_EVERY_MS;
  const [offset, setOffset] = useState(0);
  const index = (slot + offset) % REMINDERS.length;

  return (
    <section className="reminder glass-card" aria-labelledby="reminder-heading">
      <div className="reminder__head">
        <h2 id="reminder-heading" className="reminder__title">
          <Sparkles size={16} aria-hidden="true" /> Little Reminder
        </h2>
        <button
          type="button"
          className="reminder__next"
          onClick={() => setOffset((value) => value + 1)}
          aria-label="Show another little reminder"
          title="Another one"
        >
          <RefreshCw size={15} aria-hidden="true" />
        </button>
      </div>
      <p key={index} className="reminder__text">
        “{REMINDERS[index]}”
      </p>
    </section>
  );
}
