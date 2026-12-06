import { useEffect, useState } from 'react';
import { HeartShape, SparkleShape } from './Illustrations.jsx';
import './HeartBurst.css';

const PIECES = 18;
const TONES = ['rose', 'pink', 'lavender', 'purple'];

function makePieces() {
  return Array.from({ length: PIECES }, (_, index) => ({
    id: index,
    x: (Math.random() - 0.5) * 300,
    y: -(180 + Math.random() * 280),
    rotate: (Math.random() - 0.5) * 80,
    scale: 0.6 + Math.random() * 0.9,
    delay: Math.random() * 0.22,
    tone: TONES[index % TONES.length],
    sparkle: index % 6 === 5,
  }));
}

/** A little celebration of hearts when a memory is saved. */
export default function HeartBurst({ onDone }) {
  const [pieces] = useState(makePieces);

  useEffect(() => {
    const timer = setTimeout(onDone, 1900);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="heart-burst" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className={`heart-burst__piece tone-${piece.tone}`}
          style={{
            '--x': `${piece.x}px`,
            '--y': `${piece.y}px`,
            '--r': `${piece.rotate}deg`,
            '--s': piece.scale,
            '--d': `${piece.delay}s`,
          }}
        >
          {piece.sparkle ? <SparkleShape /> : <HeartShape />}
        </span>
      ))}
    </div>
  );
}
