import React, { useRef, useState } from 'react';
import { ViewShell } from '../ViewShell/ViewShell';
import { SearchIcon } from '../../BottomNav/icons';
import styles from './SearchView.module.css';

export interface SearchViewProps {
  /** Called with the entered prompt when the user submits a search */
  onSearch: (prompt: string) => void;
  /** Whether a search request is in flight */
  loading?: boolean;
}

const SUGGESTIONS = [
  'Cozy weekend getaway',
  'Budget-friendly gadgets',
  'Minimalist home decor',
  'Outdoor adventure gear',
];

/**
 * SearchView - Dedicated view with a prompt input describing what the user is
 * looking for. Submitting runs a search; the router then switches back to the
 * Feed view to show the results.
 */
export const SearchView: React.FC<SearchViewProps> = ({ onSearch, loading = false }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const submit = (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit(value);
    }
  };

  return (
    <ViewShell ariaLabel="Search">
      <div className={styles.body}>
        <label className={styles.label} htmlFor="sf-search-input">
          What are you looking for?
        </label>
        <div className={styles.inputWrap}>
          <span className={styles.inputIcon}>
            <SearchIcon />
          </span>
          <textarea
            id="sf-search-input"
            ref={inputRef}
            className={styles.input}
            placeholder="e.g. a cozy cabin for the weekend…"
            value={value}
            rows={3}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <p className={styles.suggestionsLabel}>Try one of these</p>
        <div className={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className={styles.suggestion}
              onClick={() => {
                setValue(s);
                submit(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.searchButton}
          onClick={() => submit(value)}
          disabled={!value.trim() || loading}
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>
    </ViewShell>
  );
};
