import { useMemo } from 'react';
import { HeartShape, SparkleShape } from './Illustrations.jsx';
import './AppBackground.css';

/** Small deterministic random generator so decorations stay put between renders. */
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TONES = ['rose', 'pink', 'lavender', 'purple'];

/**
 * Decorative layer: concert-glow lights, twinkling stars and floating hearts.
 * Purely visual — hidden from assistive tech and never intercepts taps.
 */
export default function AppBackground({ variant = 'app' }) {
  const isLock = variant === 'lock';
  const heartCount = isLock ? 18 : 12;
  const starCount = isLock ? 16 : 10;

  const hearts = useMemo(() => {
    const random = seededRandom(isLock ? 11 : 7);
    return Array.from({ length: heartCount }, (_, index) => ({
      id: index,
      left: ((index + 0.15 + random() * 0.7) / heartCount) * 100,
      size: 10 + random() * 20,
      duration: 16 + random() * 18,
      delay: -random() * 34,
      sway: 18 + random() * 46,
      opacity: 0.3 + random() * 0.45,
      tone: TONES[index % TONES.length],
      sparkle: index % 5 === 4,
    }));
  }, [heartCount, isLock]);

  const stars = useMemo(() => {
    const random = seededRandom(isLock ? 23 : 5);
    return Array.from({ length: starCount }, (_, index) => ({
      id: index,
      top: random() * 92 + 2,
      left: random() * 96 + 2,
      size: 6 + random() * 9,
      delay: random() * 4,
      duration: 2.6 + random() * 2.6,
      tone: index % 2 ? 'lavender' : 'pink',
    }));
  }, [starCount, isLock]);

  return (
    <div className={`app-background app-background--${variant}`} aria-hidden="true">
      <div className="bg-glow bg-glow--one" />
      <div className="bg-glow bg-glow--two" />
      <div className="bg-glow bg-glow--three" />

      {stars.map((star) => (
        <span
          key={`star-${star.id}`}
          className={`bg-star tone-${star.tone}`}
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            '--size': `${star.size}px`,
            '--delay': `${star.delay}s`,
            '--duration': `${star.duration}s`,
          }}
        >
          <SparkleShape />
        </span>
      ))}

      {hearts.map((heart) => (
        <span
          key={`heart-${heart.id}`}
          className={`bg-float tone-${heart.tone}`}
          style={{
            left: `${heart.left}%`,
            '--size': `${heart.size}px`,
            '--duration': `${heart.duration}s`,
            '--delay': `${heart.delay}s`,
            '--sway': `${heart.sway}px`,
            '--peak': heart.opacity,
          }}
        >
          <span className="bg-float__sway">{heart.sparkle ? <SparkleShape /> : <HeartShape />}</span>
        </span>
      ))}
    </div>
  );
}
