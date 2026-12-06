import { useEffect, useId, useRef, useState } from 'react';
import { Eye, EyeOff, Heart, KeyRound } from 'lucide-react';
import { APP_PASSWORD, WRONG_PASSWORD_MESSAGES } from '../config.js';
import { prefersReducedMotion } from '../utils/motion.js';
import AppBackground from './AppBackground.jsx';
import { CuteHeart, HeartShape, SparkleShape } from './Illustrations.jsx';
import './PasswordScreen.css';

/**
 * The little lock in front of the app.
 * A friendly, client-side gate only — see the note in src/config.js.
 */
export default function PasswordScreen({ onUnlock }) {
  const [value, setValue] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [unlocking, setUnlocking] = useState(false);
  const inputRef = useRef(null);
  const cardRef = useRef(null);
  const unlockTimer = useRef(null);
  const errorId = useId();
  const inputId = useId();

  useEffect(() => {
    // Focus straight away on desktop; on phones, let them admire the screen first.
    if (window.matchMedia?.('(pointer: fine)').matches) inputRef.current?.focus();
    return () => clearTimeout(unlockTimer.current);
  }, []);

  function shake() {
    if (prefersReducedMotion()) return;
    cardRef.current?.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-10px)' },
        { transform: 'translateX(9px)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(4px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 460, easing: 'ease-in-out' },
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (unlocking) return;

    const attempt = value.trim();
    if (!attempt) {
      setError('Psst… you forgot to type our little secret 🙈');
      shake();
      inputRef.current?.focus();
      return;
    }

    if (attempt === APP_PASSWORD) {
      setError('');
      setUnlocking(true);
      unlockTimer.current = setTimeout(onUnlock, prefersReducedMotion() ? 0 : 700);
      return;
    }

    setError(WRONG_PASSWORD_MESSAGES[attempts % WRONG_PASSWORD_MESSAGES.length]);
    setAttempts((count) => count + 1);
    shake();
    inputRef.current?.select();
  }

  return (
    <div className={`lock-screen${unlocking ? ' is-unlocking' : ''}`}>
      <AppBackground variant="lock" />

      <main className="lock-screen__main">
        <div className="lock-card" ref={cardRef}>
          <div className="lock-card__art">
            <span className="lock-card__halo" aria-hidden="true" />
            <CuteHeart className="lock-card__heart" />
            <HeartShape className="lock-card__mini lock-card__mini--one" />
            <HeartShape className="lock-card__mini lock-card__mini--two" />
            <SparkleShape className="lock-card__spark lock-card__spark--one" />
            <SparkleShape className="lock-card__spark lock-card__spark--two" />
            <SparkleShape className="lock-card__spark lock-card__spark--three" />
          </div>

          <h1 className="lock-card__title">
            A little world of{' '}
            <span className="nowrap">
              our own <span aria-hidden="true">💗</span>
            </span>
          </h1>
          <p className="lock-card__subtitle">Some memories are too special to leave anywhere else.</p>

          <form className="lock-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor={inputId} className="sr-only">
              Password
            </label>
            <div className={`lock-input${error ? ' has-error' : ''}`}>
              <KeyRound className="lock-input__icon" size={20} aria-hidden="true" />
              <input
                ref={inputRef}
                id={inputId}
                type={visible ? 'text' : 'password'}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter our little secret..."
                autoComplete="current-password"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={errorId}
                disabled={unlocking}
              />
              <button
                type="button"
                className="lock-input__toggle"
                onClick={() => setVisible((shown) => !shown)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                aria-controls={inputId}
              >
                {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
              </button>
            </div>

            <p id={errorId} className="lock-form__error" role="alert">
              {error}
              {error && attempts >= 2 && <span className="lock-form__hint"> Remember, it’s case-sensitive ✨</span>}
            </p>

            <button type="submit" className="btn btn--primary btn--lg lock-form__submit" disabled={unlocking}>
              {unlocking ? 'Opening our little world…' : 'Unlock My Memories'}
              <Heart size={18} fill="currentColor" aria-hidden="true" className="lock-form__submit-heart" />
            </button>
          </form>

          <p className="lock-card__whisper">
            <span aria-hidden="true">♡</span> just for the two of us <span aria-hidden="true">♡</span>
          </p>
        </div>
      </main>

      <footer className="lock-screen__footer">Crafted with love by Ashwini for ❤️ SONA</footer>
    </div>
  );
}
