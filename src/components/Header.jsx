import { CalendarHeart, Moon, Sun } from 'lucide-react';
import { useNow } from '../hooks/useNow.js';
import { formatToday, todayDateString } from '../utils/dateUtils.js';
import HeaderMenu from './HeaderMenu.jsx';
import { LogoHeart, SparkleShape } from './Illustrations.jsx';
import './Header.css';

function TodayChip() {
  const now = useNow(60_000);
  return (
    <p className="today-chip">
      <CalendarHeart size={16} aria-hidden="true" />
      <time dateTime={todayDateString(now)}>{formatToday(now)}</time>
    </p>
  );
}

export default function Header({ theme, onToggleTheme, onExport, onImport, onLock }) {
  const isDark = theme === 'dark';
  return (
    <header className="app-header">
      <div className="app-header__bar">
        <TodayChip />
        <div className="app-header__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to the soft pink theme' : 'Switch to the dark romance theme'}
            title={isDark ? 'Soft pink theme' : 'Dark romance theme'}
          >
            {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
          <HeaderMenu onExport={onExport} onImport={onImport} onLock={onLock} />
        </div>
      </div>

      <div className="brand">
        <div className="brand__logo">
          <span className="brand__logo-glow" aria-hidden="true" />
          <LogoHeart className="brand__logo-heart" />
          {/* Seven little stars, twinkling around the heart. */}
          {Array.from({ length: 7 }, (_, index) => (
            <SparkleShape key={index} className={`brand__star brand__star--${index + 1}`} />
          ))}
        </div>
        <h1 className="brand__title">
          <span className="brand__ornament" aria-hidden="true">
            ♡
          </span>{' '}
          LoveCounter{' '}
          <span className="brand__ornament" aria-hidden="true">
            ♡
          </span>
        </h1>
        <p className="brand__subtitle">Every little moment matters.</p>
      </div>
    </header>
  );
}
