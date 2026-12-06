import { useState } from 'react';
import { Lightbulb, Shuffle } from 'lucide-react';
import { useNow } from '../hooks/useNow.js';
import { DAY, getElapsed, nowToWallClockMs } from '../utils/dateUtils.js';
import { buildFunFacts, shuffle } from '../utils/funFacts.js';
import { getStoryHighlights } from '../utils/timeline.js';
import './LittleFacts.css';

const ROTATE_EVERY_MS = 12_000;
const ALL_FACT_IDS = buildFunFacts(400 * DAY).map((fact) => fact.id);

/** One fact whose numbers grow live, every second. */
function LiveFact({ factId, startMs }) {
  const now = useNow(1000);
  const { totalMs } = getElapsed(startMs, nowToWallClockMs(now));
  const fact = buildFunFacts(totalMs).find((candidate) => candidate.id === factId);
  if (!fact) return null;
  return (
    <p className="little-facts__fact">
      <span className="little-facts__emoji" aria-hidden="true">
        {fact.emoji}
      </span>
      <span>{fact.text}</span>
    </p>
  );
}

/**
 * ✨ Little Facts: playful numbers about the days since our story began.
 * Rotates on its own; the shuffle button deals a fresh random fact.
 */
export default function LittleFacts({ events }) {
  const minute = useNow(60_000);
  const rotation = useNow(ROTATE_EVERY_MS) / ROTATE_EVERY_MS;
  // `base` is the rotation at which `order[0]` was showing.
  const [deck, setDeck] = useState(() => ({ order: shuffle(ALL_FACT_IDS), base: rotation }));

  const nowWall = nowToWallClockMs(minute);
  const { first } = getStoryHighlights(events, nowWall);
  if (!first) return null;

  // Only facts that make sense for this much time (e.g. no "full moons" after 3 days).
  const available = new Set(buildFunFacts(getElapsed(first.ms, nowWall).totalMs).map((fact) => fact.id));
  const playable = (order) => order.filter((id) => available.has(id));
  const list = playable(deck.order);
  const currentId = list[(((rotation - deck.base) % list.length) + list.length) % list.length];

  function reshuffle() {
    // New random order with the current fact moved to the back, so the next one is always different.
    const fresh = [...shuffle(deck.order.filter((id) => id !== currentId)), currentId];
    setDeck({ order: fresh, base: rotation });
  }

  return (
    <section className="little-facts glass-card" aria-labelledby="facts-heading">
      <div className="little-facts__head">
        <h2 id="facts-heading" className="little-facts__title">
          <Lightbulb size={16} aria-hidden="true" /> Little Facts
        </h2>
        <button
          type="button"
          className="little-facts__shuffle"
          onClick={reshuffle}
          aria-label="Shuffle to another little fact"
          title="Shuffle"
        >
          <Shuffle size={15} aria-hidden="true" />
        </button>
      </div>
      <p className="little-facts__since">Since “{first.event.title}”…</p>
      {/* Keyed by fact, so each new fact fades in. */}
      <LiveFact key={currentId} factId={currentId} startMs={first.ms} />
    </section>
  );
}
