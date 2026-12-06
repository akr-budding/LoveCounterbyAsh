import { ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarClock, Search, X } from 'lucide-react';
import { SORT_OPTIONS } from '../utils/timeline.js';
import './Toolbar.css';

const SORT_ICONS = {
  latest: ArrowDownWideNarrow,
  oldest: ArrowUpNarrowWide,
  upcoming: CalendarClock,
};

/** Search box + sort switcher for the timeline. */
export default function Toolbar({ query, onQueryChange, sort, onSortChange }) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Search className="search-box__icon" size={18} aria-hidden="true" />
        <input
          type="search"
          className="search-box__input"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              onQueryChange('');
            }
          }}
          placeholder="Search memories…"
          aria-label="Search memories by title or notes"
          enterKeyHint="search"
        />
        {query && (
          <button type="button" className="search-box__clear" onClick={() => onQueryChange('')} aria-label="Clear search">
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="sort-switch" role="group" aria-label="Sort memories">
        {SORT_OPTIONS.map((option) => {
          const Icon = SORT_ICONS[option.value];
          const active = sort === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`sort-switch__option${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onSortChange(option.value)}
            >
              <Icon size={15} aria-hidden="true" />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
