import { Plus, SearchX } from 'lucide-react';
import { LoveLetter } from './Illustrations.jsx';
import './EmptyState.css';

/** Shown before the very first memory is added. */
export function EmptyState({ onAdd }) {
  return (
    <div className="empty-state glass-card">
      <LoveLetter className="empty-state__art" />
      <h3 className="empty-state__title">Our love story is waiting to be written ✨</h3>
      <p className="empty-state__text">
        Add the very first memory — the day you met, your first date, or any little moment that made your heart skip.
      </p>
      <button type="button" className="btn btn--primary" onClick={onAdd}>
        <Plus size={18} aria-hidden="true" />
        Add our first memory
      </button>
    </div>
  );
}

/** Shown when a search finds nothing. */
export function NoResults({ query, onClear }) {
  return (
    <div className="empty-state empty-state--compact glass-card" role="status">
      <SearchX className="empty-state__icon" size={34} aria-hidden="true" />
      <h3 className="empty-state__title">No memories match “{query.trim()}”</h3>
      <p className="empty-state__text">Try another word — maybe a place, a feeling, or a little detail from the notes.</p>
      <button type="button" className="btn btn--ghost" onClick={onClear}>
        Clear search
      </button>
    </div>
  );
}
