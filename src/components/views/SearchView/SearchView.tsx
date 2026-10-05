import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ViewShell } from '../ViewShell/ViewShell';
import { SearchIcon } from '../../BottomNav/icons';
import { useData } from '../../../contexts/DataContext';
import { Card } from '../../../types/card';
import { Location } from '../../../types/location';
import { isVideoCard } from '../../../guards/cardType.guard';
import styles from './SearchView.module.css';

export interface SearchViewProps {
  /** Whether the view is currently visible. Results aren't fetched until the view is first activated. */
  active: boolean;
  /** Called when the user requests to go back to the previous view */
  onBack: () => void;
  /** Called with the clicked card (and its location, if any) to open its detail view */
  onCardClick: (card: Card, location: Location | null) => void;
  /** Called with the trimmed query whenever a new search is actually run */
  onFilterChange?: (prompt: string) => void;
}

/** Number of cards fetched per page from the /queue endpoint. */
const PAGE_LIMIT = 20;
/** Delay before a query change triggers a new search, to avoid a request per keystroke. */
const DEBOUNCE_MS = 350;

function getImageUrl(card: Card): string | undefined {
  if (card.type === 'image' || card.type === 'article') return card.imageUrl;
  if (isVideoCard(card)) return card.summaryImage ?? card.videoThumbnail;
  return undefined;
}

/**
 * SearchView - Dedicated view with a single-line query input and a paginated,
 * lazily-loaded list of matching cards fetched from the /queue endpoint.
 * Typing filters the list (debounced); scrolling near the bottom loads the next
 * page. Clicking a card opens its detail view.
 */
export const SearchView: React.FC<SearchViewProps> = ({ active, onBack, onCardClick, onFilterChange }) => {
  const { searchCards } = useData();

  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<Card[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  // Guards against out-of-order responses (e.g. a slow earlier request resolving after a later one).
  const requestIdRef = useRef(0);
  // The view stays mounted while hidden, so defer the first /queue request until it is actually opened.
  const [activated, setActivated] = useState(active);
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    setActivated(true);
    inputRef.current?.focus();
  }, [active]);

  const fetchPage = useCallback(
    async (prompt: string, pageToLoad: number, reset: boolean) => {
      const requestId = ++requestIdRef.current;
      if (reset) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      const result = await searchCards(prompt, pageToLoad, PAGE_LIMIT);
      if (requestId !== requestIdRef.current) return;

      if (result.pagination === null) {
        setError('Something went wrong while searching. Please try again.');
        if (reset) {
          setCards([]);
          setLocations([]);
        }
      } else {
        setCards((prev) => (reset ? result.cards : [...prev, ...result.cards]));
        setLocations((prev) => (reset ? result.locations : [...prev, ...result.locations]));
        setHasNextPage(result.pagination.hasNextPage);
        setPage(pageToLoad);
      }

      setLoading(false);
      setLoadingMore(false);
    },
    [searchCards]
  );

  // Debounce query changes, then (re)load the first page.
  useEffect(() => {
    if (!activated) return undefined;
    const trimmed = query.trim();
    const delay = hasFetchedRef.current ? DEBOUNCE_MS : 0;
    const timeout = setTimeout(() => {
      hasFetchedRef.current = true;
      fetchPage(trimmed, 1, true);
      onFilterChange?.(trimmed);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, delay);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activated]);

  // Lazy pagination: load the next page once the sentinel below the list scrolls into view.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !loading && !loadingMore) {
          fetchPage(query.trim(), page + 1, false);
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, loading, loadingMore, page, query, fetchPage]);

  const hasResults = cards.length > 0;
  const trimmedQuery = query.trim();

  return (
    <ViewShell ariaLabel="Search" flush>
      <div className={styles.container}>
        <div className={styles.header}>
          <button type="button" className={styles.backButton} onClick={onBack} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className={styles.inputWrap}>
            <span className={styles.inputIcon}>
              <SearchIcon />
            </span>
            <input
              ref={inputRef}
              type="search"
              className={styles.input}
              placeholder="Search…"
              aria-label="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className={styles.clearButton}
                aria-label="Clear search"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className={styles.results}>
          {error && <p className={styles.error}>{error}</p>}

          {!loading && !hasResults && !error && (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>
                <SearchIcon />
              </span>
              <p className={styles.emptyTitle}>
                {trimmedQuery ? 'No results found' : 'No cards to show'}
              </p>
              {trimmedQuery && <p className={styles.emptyHint}>Try a different search term.</p>}
            </div>
          )}

          {loading && cards.length === 0 && (
            <div className={styles.loadingState}>
              <span className={styles.spinner} aria-hidden="true" />
            </div>
          )}

          {hasResults && (
            <ul className={styles.list}>
              {cards.map((card, index) => {
                if (card.type === 'ad') return null;
                const imageUrl = getImageUrl(card);
                const location = locations.find((loc) => loc.cardId === card.id) ?? null;
                return (
                  <li key={`${card.id}-${index}`} className={styles.item}>
                    <button
                      type="button"
                      className={styles.itemMain}
                      onClick={() => onCardClick(card, location)}
                    >
                      <div className={styles.thumb}>
                        {imageUrl ? (
                          <img src={imageUrl} alt="" className={styles.thumbImg} />
                        ) : (
                          <span className={styles.thumbPlaceholder}>No image</span>
                        )}
                      </div>
                      <div className={styles.info}>
                        {card.title && <span className={styles.itemTitle}>{card.title}</span>}
                        {location && (
                          <span className={styles.itemLocation}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path
                                d="M12 21s-7-6.5-7-11.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21z"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinejoin="round"
                              />
                              <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.8" />
                            </svg>
                            {location.name}
                          </span>
                        )}
                        {typeof card.price === 'number' && (
                          <span className={styles.itemPrice}>
                            {card.price} {card.currency || ''}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />

          {loadingMore && (
            <div className={styles.loadingMore}>
              <span className={styles.spinner} aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </ViewShell>
  );
};
