import { useId } from 'react';

/** A simple filled heart that takes the current text colour. */
export function HeartShape({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
    </svg>
  );
}

/** A four-point twinkle star. */
export function SparkleShape({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path fill="currentColor" d="M12 1.5Q13.4 10.6 22.5 12Q13.4 13.4 12 22.5Q10.6 13.4 1.5 12Q10.6 10.6 12 1.5Z" />
    </svg>
  );
}

/** The glowing gradient heart used as the app's logo. */
export function LogoHeart({ className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`logo-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb0cf" />
          <stop offset="0.55" stopColor="#ec5c97" />
          <stop offset="1" stopColor="#a77bf3" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#logo-${id})`}
        d="M32 56C14 44 5 33 5 21.5 5 13 11.6 7 19.3 7c5.4 0 9.8 2.9 12.7 7.4C34.9 9.9 39.3 7 44.7 7 52.4 7 59 13 59 21.5 59 33 50 44 32 56z"
      />
      <ellipse cx="20" cy="18" rx="6.5" ry="4" fill="#fff" opacity=".5" transform="rotate(-28 20 18)" />
      <circle cx="28.5" cy="13.5" r="1.6" fill="#fff" opacity=".7" />
    </svg>
  );
}

/** The cute smiling heart on the password screen. */
export function CuteHeart({ className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`cute-${id}`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ffc2da" />
          <stop offset="0.5" stopColor="#f06a9f" />
          <stop offset="1" stopColor="#b57cf2" />
        </linearGradient>
        <radialGradient id={`cute-glow-${id}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="cute-heart-body">
        <path
          fill={`url(#cute-${id})`}
          d="M80 140C34 108 8 80 8 50 8 26 26 10 48 10c14 0 25 7 32 19 7-12 18-19 32-19 22 0 40 16 40 40 0 30-26 58-72 90z"
        />
        <path
          fill={`url(#cute-glow-${id})`}
          d="M80 140C34 108 8 80 8 50 8 26 26 10 48 10c14 0 25 7 32 19 7-12 18-19 32-19 22 0 40 16 40 40 0 30-26 58-72 90z"
        />
        <ellipse cx="44" cy="36" rx="15" ry="8" fill="#fff" opacity=".55" transform="rotate(-32 44 36)" />
        <circle cx="63" cy="27" r="3.6" fill="#fff" opacity=".7" />
        <g className="cute-heart-face" fill="none" stroke="#6b1d43" strokeWidth="4.2" strokeLinecap="round">
          <path d="M55 68q7-8 14 0" />
          <path d="M91 68q7-8 14 0" />
          <path d="M72 82q8 8.5 16 0" strokeWidth="3.6" />
        </g>
        <ellipse cx="51" cy="83" rx="9.5" ry="5.5" fill="#ff5c99" opacity=".45" />
        <ellipse cx="109" cy="83" rx="9.5" ry="5.5" fill="#ff5c99" opacity=".45" />
      </g>
    </svg>
  );
}

/** A love letter for the empty timeline. */
export function LoveLetter({ className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`env-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="letter-env-top" />
          <stop offset="1" className="letter-env-bottom" />
        </linearGradient>
        <linearGradient id={`seal-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9ec4" />
          <stop offset="1" stopColor="#a77bf3" />
        </linearGradient>
      </defs>
      <path className="letter-back" d="M30 78l70-46 70 46v68a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z" />
      <g className="letter-paper">
        <rect x="48" y="28" width="104" height="92" rx="10" />
        <path className="letter-lines" d="M64 78h72M64 90h58M64 102h66" />
        <path
          fill={`url(#seal-${id})`}
          d="M100 66.5l-2.2-2C89.6 57 84 52 84 45.8c0-5 3.9-8.8 8.8-8.8 2.8 0 5.4 1.3 7.2 3.4 1.8-2.1 4.4-3.4 7.2-3.4 4.9 0 8.8 3.8 8.8 8.8 0 6.2-5.6 11.2-13.8 18.7l-2.2 2z"
        />
      </g>
      <path fill={`url(#env-${id})`} className="letter-front" d="M30 82l70 44 70-44v64a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z" />
      <path className="letter-fold" d="M30 146l52-36M170 146l-52-36" />
      <g className="letter-sparkles">
        <path d="M24 30Q25.2 37.8 33 39Q25.2 40.2 24 48Q22.8 40.2 15 39Q22.8 37.8 24 30Z" />
        <path d="M176 18Q177 24 183 25Q177 26 176 32Q175 26 169 25Q175 24 176 18Z" />
        <path d="M184 92Q184.8 96.2 189 97Q184.8 97.8 184 102Q183.2 97.8 179 97Q183.2 96.2 184 92Z" />
      </g>
    </svg>
  );
}
