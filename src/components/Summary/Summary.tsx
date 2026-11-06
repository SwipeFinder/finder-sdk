import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Card } from '../../types/card';
import { SwipeDirection } from '../../types/swipe';
import { isAdCard, isVideoCard } from '../../guards/cardType.guard';
import styles from './Summary.module.css';

import yesEmojiSrc from '../../assets/emoji/regular/yes.svg';
import noEmojiSrc from '../../assets/emoji/regular/no.svg';
import maybeEmojiSrc from '../../assets/emoji/regular/maybe.svg';
import seenEmojiSrc from '../../assets/emoji/regular/seen.svg';
import { NavigationUIConfig, SummaryUIConfig } from '../../types/FeedUIConfig';
import { fontFamilyStyle, fontWeightProps, textTransformStyle } from '../../utils/fonts';

export interface SummaryProps {
  /** Cards grouped by swipe direction */
  cardsByDirection: { [key in SwipeDirection]: Card[] };
  /** Navigation UI configuration */
  navigationUIConfig: NavigationUIConfig;
  /** Summary UI configuration */
  summaryUIConfig: SummaryUIConfig;
  /** Callback when card is clicked */
  onCardClick?: (
    cardId: string | undefined,
    cardUrl: string | undefined,
    cardPosition: number | undefined
  ) => void;
  /** Callback for share button */
  onShareClick?: (rightCardIds: string[], upCardIds: string[]) => void;
  /** Whether component should be visible */
  visible?: boolean;
  /** Additional CSS class */
  className?: string;
}

const DIRECTION_ORDER: SwipeDirection[] = ['right', 'up', 'down', 'left'];

const EMOJI: { [key in SwipeDirection]: string } = {
  right: yesEmojiSrc,
  left: noEmojiSrc,
  up: maybeEmojiSrc,
  down: seenEmojiSrc,
};

const ACCENT: { [key in SwipeDirection]: string } = {
  right: '#16a34a',
  left: '#e11d48',
  up: '#f59e0b',
  down: '#2563eb',
};

const EMPTY_HINT: { [key in SwipeDirection]: string } = {
  right: 'Cards you swipe right will show up here.',
  left: 'Cards you swipe left will show up here.',
  up: 'Cards you swipe up will show up here.',
  down: 'Cards you swipe down will show up here.',
};

type DisplayCard = Exclude<Card, { type: 'ad' }>;

const getImageUrl = (card: DisplayCard): string | undefined => {
  if (isVideoCard(card)) return card.summaryImage ?? card.videoThumbnail;
  return card.imageUrl;
};

const formatPrice = (price: number, currency?: string): string => {
  if (currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(price);
    } catch {
      return `${price} ${currency}`;
    }
  }
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(price);
};

const hasValidId = (id: string | undefined | null): id is string => !!id;

const ShareIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

const ChevronIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

interface SummaryCardProps {
  card: DisplayCard;
  index: number;
  layout: 'list' | 'grid';
  onClick: () => void;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ card, index, layout, onClick }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getImageUrl(card);
  const showImage = !!imageUrl && !imageFailed;
  const title = card.title || 'Untitled';
  const price = typeof card.price === 'number' ? formatPrice(card.price, card.currency) : null;

  const media = showImage ? (
    <img
      src={imageUrl}
      alt=""
      loading="lazy"
      className={styles.cardImage}
      onError={() => setImageFailed(true)}
    />
  ) : (
    <div className={styles.cardPlaceholder} aria-hidden="true">
      {title.charAt(0).toUpperCase()}
    </div>
  );

  const commonProps = {
    type: 'button' as const,
    onClick,
    style: { animationDelay: `${Math.min(index, 10) * 40}ms` },
    'data-card-id': card.id || '',
    'data-card-url': card.url || '',
    'data-card-position': card.position ?? '',
    'aria-label': price ? `${title}, ${price}` : title,
  };

  if (layout === 'grid') {
    return (
      <button {...commonProps} className={`${styles.gridItem} summary-card-item`}>
        <div className={styles.gridMedia}>
          {media}
          {card.type === 'video' && <span className={styles.videoBadge}>▶</span>}
        </div>
        <div className={styles.gridOverlay}>
          <span className={styles.gridTitle}>{title}</span>
          {price && <span className={styles.gridPrice}>{price}</span>}
        </div>
      </button>
    );
  }

  return (
    <button {...commonProps} className={`${styles.listItem} summary-card-item`}>
      <div className={styles.listMedia}>
        {media}
        {card.type === 'video' && <span className={styles.videoBadge}>▶</span>}
      </div>
      <div className={styles.listContent}>
        <span className={styles.listTitle}>{title}</span>
        {card.description && <span className={styles.listDescription}>{card.description}</span>}
        {price && <span className={styles.listPrice}>{price}</span>}
      </div>
      <span className={styles.listChevron}>
        <ChevronIcon />
      </span>
    </button>
  );
};

/**
 * Summary component - shown after all cards are swiped.
 * Pure component: receives all data via props and communicates through callbacks.
 */
export const Summary: React.FC<SummaryProps> = ({
  cardsByDirection,
  navigationUIConfig,
  summaryUIConfig,
  onCardClick,
  onShareClick,
  visible = true,
  className = '',
}) => {
  const swipeOptions = navigationUIConfig.options;
  const {
    endCardType = 'list',
    title = 'Your picks',
    subtitle = 'You reviewed {count} cards',
    subtitleEmpty = 'You haven’t swiped any cards yet',
    explanationTexts = {},
    tabsBackgroundColor = '#f5f5f5',
    tabsBorderColor = '#e0e0e0',
    cardItemBackgroundColor = '#F2F2F2',
    cardItemTextColor = '#181818',
    contentBackgroundColor = '#ffffff',
    explanationVisible = false,
    fontFamily,
    textTransform,
    fontWeight,
  } = summaryUIConfig;

  const availableOptions = useMemo(
    () =>
      DIRECTION_ORDER.map((key) => ({ key, config: swipeOptions[key] })).filter(
        (option) => option.config?.enabled
      ),
    [swipeOptions]
  );

  const visibleCards = useMemo(() => {
    const result = {} as { [key in SwipeDirection]: DisplayCard[] };
    DIRECTION_ORDER.forEach((key) => {
      result[key] = (cardsByDirection[key] || []).filter(
        (card): card is DisplayCard => !!card && !isAdCard(card)
      );
    });
    return result;
  }, [cardsByDirection]);

  const totalCount = availableOptions.reduce((sum, o) => sum + visibleCards[o.key].length, 0);

  const [activeTab, setActiveTab] = useState<SwipeDirection | null>(null);
  const tabRefs = useRef<{ [key in SwipeDirection]?: HTMLButtonElement | null }>({});

  // Default to the first tab that actually has cards
  useEffect(() => {
    if (availableOptions.length === 0) return;
    if (activeTab && availableOptions.some((o) => o.key === activeTab)) return;
    const firstWithCards = availableOptions.find((o) => visibleCards[o.key].length > 0);
    setActiveTab((firstWithCards ?? availableOptions[0]).key);
  }, [availableOptions, visibleCards, activeTab]);

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % availableOptions.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + availableOptions.length) % availableOptions.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = availableOptions.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      const nextKey = availableOptions[nextIndex].key;
      setActiveTab(nextKey);
      tabRefs.current[nextKey]?.focus();
    },
    [availableOptions]
  );

  const rightCardIds = useMemo(() => visibleCards.right.map((c) => c.id).filter(hasValidId), [visibleCards]);
  const upCardIds = useMemo(() => visibleCards.up.map((c) => c.id).filter(hasValidId), [visibleCards]);
  const shareCount = rightCardIds.length + upCardIds.length;

  const handleShareClick = () => {
    if (!onShareClick || shareCount === 0) return;
    onShareClick(rightCardIds, upCardIds);
  };

  if (!visible || availableOptions.length === 0) {
    return null;
  }

  const active = availableOptions.find((o) => o.key === activeTab) ?? availableOptions[0];
  const activeCards = visibleCards[active.key];
  const activeAccent = ACCENT[active.key];
  const explanationText = explanationTexts[active.key]?.replace(/\\A/g, '\n') || '';
  const activeIndex = availableOptions.findIndex((o) => o.key === active.key);

  const cssVars = {
    '--sf-summary-header-bg': tabsBackgroundColor,
    '--sf-summary-border': tabsBorderColor,
    '--sf-summary-item-bg': cardItemBackgroundColor,
    '--sf-summary-text': cardItemTextColor,
    '--sf-summary-content-bg': contentBackgroundColor,
    '--sf-summary-accent': activeAccent,
    '--sf-summary-tab-count': availableOptions.length,
    '--sf-summary-tab-index': activeIndex,
    ...fontFamilyStyle(fontFamily),
    ...textTransformStyle(textTransform),
  } as React.CSSProperties;

  return (
    <div className={`${styles.summaryContainer} summary-container ${className}`.trim()} style={cssVars} {...fontWeightProps(fontWeight)}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>
            {totalCount === 0
              ? subtitleEmpty
              : subtitle.replace(/\{count\}/g, String(totalCount))}
          </p>
        </div>

        <div className={`${styles.tabs} summary-tabs`} role="tablist" aria-label="Summary categories">
          <span className={styles.tabIndicator} aria-hidden="true" />
          {availableOptions.map((option, index) => {
            const isActive = option.key === active.key;
            const count = visibleCards[option.key].length;
            return (
              <button
                key={option.key}
                ref={(el) => {
                  tabRefs.current[option.key] = el;
                }}
                type="button"
                role="tab"
                id={`sf-summary-tab-${option.key}`}
                aria-selected={isActive}
                aria-controls={`sf-summary-panel-${option.key}`}
                tabIndex={isActive ? 0 : -1}
                data-tab={option.key}
                className={`${styles.tab} ${isActive ? styles.tabActive : ''} summary-tab`}
                style={{ '--sf-tab-accent': ACCENT[option.key] } as React.CSSProperties}
                onClick={() => setActiveTab(option.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                <span className={styles.tabIconWrap}>
                  <img src={EMOJI[option.key]} alt="" className={`${styles.tabIcon} summary-emoji-icon`} />
                  <span className={`${styles.tabCount} ${count === 0 ? styles.tabCountEmpty : ''}`}>{count}</span>
                </span>
                <span className={`${styles.tabLabel} summary-emoji-label`}>{option.config.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className={styles.content}>
        <div
          key={active.key}
          role="tabpanel"
          id={`sf-summary-panel-${active.key}`}
          aria-labelledby={`sf-summary-tab-${active.key}`}
          className={`${styles.panel} summary-panel active ${onShareClick ? styles.panelWithFab : ''}`}
          data-panel={active.key}
        >
          {explanationVisible && explanationText && activeCards.length > 0 && (
            <div className={styles.explanation}>{explanationText}</div>
          )}

          {activeCards.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <img src={EMOJI[active.key]} alt="" />
              </div>
              <h3 className={styles.emptyTitle}>Nothing here yet</h3>
              <p className={styles.emptyText}>{EMPTY_HINT[active.key]}</p>
            </div>
          ) : (
            <div className={endCardType === 'grid' ? styles.grid : styles.list}>
              {activeCards.map((card, index) => (
                <SummaryCard
                  key={card.id || index}
                  card={card}
                  index={index}
                  layout={endCardType}
                  onClick={() => onCardClick?.(card.id, card.url, card.position)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {onShareClick && (
        <button
          type="button"
          className={styles.shareButton}
          onClick={handleShareClick}
          disabled={shareCount === 0}
          aria-label={shareCount > 0 ? `Share ${shareCount} picks` : 'Nothing to share yet'}
        >
          <ShareIcon />
          <span>Share picks</span>
          {shareCount > 0 && <span className={styles.shareCount}>{shareCount}</span>}
        </button>
      )}
    </div>
  );
};
