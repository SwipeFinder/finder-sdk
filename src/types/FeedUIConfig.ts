export type SwipeDirection = 'right' | 'left' | 'up' | 'down';

/** Letter case transform of a text (CSS `text-transform`) */
export type TextTransform = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
/** Font weight of a text (normal or bold) */
export type FontWeight = 'normal' | 'bold';

export interface SummaryUIConfig {
  /** Whether summary is enabled - default is true */
  enabled: boolean;  
  /** Summary layout type - default is 'list' */
  endCardType: 'list' | 'grid';


  /** Summary title - default is 'Your picks' */
  title?: string;
  /** Summary subtitle, `{count}` is replaced by the number of reviewed cards - default is 'You reviewed {count} cards' */
  subtitle?: string;
  /** Summary subtitle shown when no cards were swiped */
  subtitleEmpty?: string;

  /** Whether to show explanation text in summary - default is false */
  explanationVisible: boolean;
  /** Summary explanation texts per direction */
  explanationTexts: {
    right?: string;
    left?: string;
    up?: string;
    down?: string;
  };

  /** Summary tabs background color - default is '#f5f5f5' */
  tabsBackgroundColor: string;
  /** Summary tabs border color - default is '#e0e0e0' */
  tabsBorderColor: string;
  /** Summary card item background color - default is '#F2F2F2' */
  cardItemBackgroundColor: string;
  /** Summary card item text color - default is '#181818' */
  cardItemTextColor: string;
  /** Summary content background color - default is '#ffffff' */
  contentBackgroundColor: string;
  /** Font family of the summary and history drawer texts (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform of the summary and history drawer texts (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight of the summary and history drawer texts (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;

  /** Custom CSS class name */
  className: string;
}

export interface HistoryUIConfig {
  /** Whether history is enabled - default is true */
  enabled: boolean;
  /** History button size in pixels - default is 40 */
  buttonSize: number;
  /** History button color - default is '#415c77' */
  buttonColor: string;

  /** History button tooltip text - default is 'History' */
  tooltipText: string;
  /** History button tooltip text size in pixels - default is 12 */
  tooltipTextSize: number;
  /** History button tooltip text color - default is '#000000' */
  tooltipTextColor: string;
  /** History button tooltip background color - default is '#FFFFFF' */
  tooltipBackgroundColor: string;
  /** History button tooltip font family (falls back to the global `FinderUIConfig.fontFamily`) */
  tooltipFontFamily?: string;
  /** History button tooltip text transform (falls back to the global `FinderUIConfig.textTransform`) */
  tooltipTextTransform?: TextTransform;
  /** History button tooltip font weight (falls back to the global `FinderUIConfig.fontWeight`) */
  tooltipFontWeight?: FontWeight;

  /** History button tooltip timeout in milliseconds - default is 3000 */
  tooltipTimeout: number;
  
  /** History button position from bottom in percentage - default is 20 */
  buttonBottomPosition: number;
  /** History button position from left in percentage - default is 50 */
  buttonLeftPosition: number;
  
  /** History drawer height in percentage - default is 70% */
  drawerHeight: number;
  /** History drawer max height in percentage - default is 90% */
  drawerMaxHeight: number;
  /** History drawer close button text - default is 'Close' */
  drawerCloseButtonText: string;
  /** History drawer item background color - default is '#F2F2F2' */
  drawerItemBackgroundColor: string;
  /** History drawer item text color - default is '#181818' */
  drawerItemTextColor: string;
  /** History drawer content background color - default is '#ffffff' */
  drawerContentBackgroundColor: string;
  /** History drawer tabs background color - default is '#f5f5f5' */
	drawerTabsBackgroundColor: string;
  /** History drawer tabs border color - default is '#e0e0e0' */
  drawerTabsBorderColor: string;
	/** History drawer end card type - default is 'list' */
  drawerEndCardType: 'list' | 'grid';
}

export interface FiltersUIConfig {
  /** Whether filters are enabled - default is true */
  enabled: boolean;
  /** Filters button text - default is 'Filters' */
  buttonText: string;
  /** Filters button color - default is '#415c77' */
  buttonColor: string;
	/** Filters button position from left in percentage - default is 50 */
  buttonLeftPosition: number;
  /** Filters button position from bottom in percentage - default is 20 */
  buttonBottomPosition: number;
  /** Filters button icon size in pixels - default is 16 */
  iconSize: number;
  /** Filters button text color - default is '#FFFFFF' */
  textColor: string;
  /** Whether to show filter icon - default is true */
  showIcon: boolean;
  /** Distance in pixels of the card's category pills and filter button from the bottom of the card - default is 12 */
  categoriesPositionBottom?: number;


	/** Filters drawer close button text - default is 'Close' */
	drawerCloseButtonText: string;
	/** Filters drawer categories title - default is 'Categories' */
  drawerCategoriesTitle: string;
  /** @deprecated The filters drawer no longer has a prompt input; kept for config compatibility */
  drawerPromptPlaceholder?: string;
}

export interface CardsCounterUIConfig {
  /** Whether cards counter are enabled - default is true */
  enabled: boolean;
  /** Cards counter text - default is 'Cards counter' */
  text: string;
  /** Cards counter text size in pixels - default is 12 */
  textSize: number;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;

	/** Cards counter position from bottom in percentage - default is 20 */
	positionBottom: number;
	/** Cards counter position from left in percentage - default is 50 */
	positionLeft: number;
}

export interface LogoUIConfig {
  /** Whether logo are enabled - default is true */
  enabled: boolean;
  /** Logo URL - default is 'https://www.example.com/logo.png' */
  url: string;
  /** Logo size in pixels - default is 100 */
  size: number;

	/** Logo position Y in percentage - default is 15 */
	positionY: number;
	/** Logo position X in percentage - default is 15 */
	positionX: number;

	/** Logo auto hide timeout in milliseconds - default is 3000 */
	autoHideTimeout: number;
}

export interface TutorialUIConfig {
  /** Whether tutorial is enabled - default is true */
  enabled: boolean;
  /** Tutorial hand size in pixels - default is 80 */
  size: number;
  /** Tutorial hand color - default is '#FFFFFF' */
  color: string;
  /** Tutorial hand transparency - default is 100 */
  opacity: number;

  /** Tutorial vertical position in percentage - default is 50 */
  verticalPosition: number;
}

export interface NavigationUIConfig {
  type: 'vertical-emojis' | 'side-emojis' | 'side-arrows' | 'none';

  /** Swipeoptions */
  options: {
    [key in SwipeDirection]: { enabled: boolean, gesture: boolean, label: string };
  }
  
	/** Navigation button size in pixels - default is 40 */
	size: number;

	/** Navigation button background color - default is '#FFFFFF' */
	backgroundColor: string;
	/** Navigation button text color - default is '#000000' */
	textColor: string;
	/** Navigation button text size in pixels - default is 12 */
	textSize: number;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;

	/** Applicable only for 'side-emojis' and 'side-arrows' types */
	/** Navigation button spread in percentage - default is 100 */
	buttonsSpread: number;

	/** Applicable only for 'vertical-emojis' type */
	/** Navigation button position from right in percentage - default is 20 */
	positionRight: number;
	/** Navigation button position from top in percentage - default is 20 */
	positionTop: number;
}

export interface NavigationDemoTooltipUIConfig {
  /** Whether demo tooltip are enabled - default is true */
  enabled: boolean;
  /** Navigation button tooltip text - default is 'Click Here' */
  text: string;
	/** Navigation button tooltip text color - default is '#000000' */
	textColor: string;
	/** Navigation button tooltip text size in pixels - default is 12 */
	textSize: number;
	/** Navigation button tooltip background color - default is '#FFFFFF' */
	backgroundColor: string;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;
	/** Navigation button tooltip timeout in milliseconds (0 - no limit, tooltip stays until the first swipe) - default is 0 */
	timeout: number;
	/** Navigation button tooltip keep - default is false */
	keep: boolean;
	/** Background color for gradient transition (optional) */
	backgroundColorTransition?: string;
	/** Border color (empty - no border) */
	borderColor?: string;
	/** Border radius in pixels */
	borderRadius?: number;
	/** Horizontal padding (left/right) in pixels */
	paddingX?: number;
	/** Vertical padding (top/bottom) in pixels */
	paddingY?: number;
	/** Background opacity (0–100) — does not affect text */
	opacity?: number;
	/**
	 * Whether the tooltip is attached to the swipe buttons. Works only for 'vertical-emojis' type;
	 * otherwise the tooltip is shown in the center of the feed. Default is true for 'vertical-emojis'.
	 */
	pointsToButtons?: boolean;

  /** Applicable only for the centered tooltip (when it does not point to the buttons) */
	/** Vertical offset from the center in pixels (positive moves the tooltip up) */
	bottomOffset: number;
}

export interface CardTitleUIConfig {
  /** Whether card title are enabled - default is true */
  enabled: boolean;
  /** Card title text size in pixels - default is 12 */
  textSize: number;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;
  /** Card title position from bottom in percentage of the card height - default is 10 */
  positionBottom: number;
  /**
   * Card title position from bottom in pixels. Takes precedence over `positionBottom`,
   * so the title keeps the same distance from the bottom regardless of the Finder height.
   */
  positionBottomPx?: number;
  /** Card title container max width in pixels - optional */
  containerWidth?: number;
}

export interface CardDescriptionUIConfig {
  /** Whether card description text is enabled - default is true */
  enabled: boolean;
  /** Card description text size in pixels - default is 14 */
  textSize: number;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;
  /** Card description container max width in pixels - optional */
  containerWidth?: number;
}

export interface CardGradientUIConfig {
  /** Whether card gradient are enabled - default is true */
  type: 'none' | 'top' | 'bottom' | 'top-and-bottom';
  /** Card gradient color - default is '#000000' */
  color: string;
}

export interface CardUIConfig {
  /** Card title UI configuration */
  title: CardTitleUIConfig;
  /** Card description UI configuration */
  description?: CardDescriptionUIConfig;
  /** Card gradient UI configuration */
  gradient: CardGradientUIConfig;
}

export interface VolumeControlUIConfig {
  /** Whether volume control are enabled - default is true */
  enabled: boolean;
  /** Volume control size in pixels - default is 40 */
  size: number;
  /** Volume control position - default is 'top-right' */
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Whether volume control is visible - default is true */
  volumeControl: boolean;

}

export interface UrlButtonUIConfig {
  /** Button label text */
  text: string;
  /** Font size in pixels */
  fontSize: number;
  /** Font family override (falls back to the global `FinderUIConfig.fontFamily`) */
  fontFamily?: string;
  /** Text transform override (falls back to the global `FinderUIConfig.textTransform`) */
  textTransform?: TextTransform;
  /** Font weight override (falls back to the global `FinderUIConfig.fontWeight`) */
  fontWeight?: FontWeight;
  /** Text color */
  textColor: string;
  /** Background color */
  backgroundColor: string;
  /** Background color for gradient transition (optional) */
  backgroundColorTransition?: string;
  /** Border color */
  borderColor: string;
  /** Border radius in pixels */
  borderRadius: number;
  /** Horizontal padding (left/right) in pixels */
  paddingX: number;
  /** Vertical padding (top/bottom) in pixels */
  paddingY: number;
  /** Background opacity (0–100) — does not affect text */
  opacity: number;
  /** Distance from the bottom of the app (above the bottom nav bar) in pixels */
  positionBottom: number;
}

export interface MapUIConfig {
  /** Whether the Map tab is shown in the bottom navigation and the map is shown
   * in the card detail view (when a location is available) - default is true */
  enabled: boolean;
}

export interface BottomNavUIConfig {
  /** Whether the bottom navigation bar (Feed, Map, Search, Saved) is shown - default is true */
  enabled: boolean;
}

export interface FinderUIConfig {
  /**
   * Font family used by all texts in the Finder (e.g. 'Arial', 'Georgia', 'Roboto Slab').
   * Element-level `fontFamily` settings override it. Default is Arial.
   */
  fontFamily?: string;

  /**
   * Text transform (letter case) applied to all texts in the Finder.
   * Element-level `textTransform` settings override it. Default - each element's own style.
   */
  textTransform?: TextTransform;
  /**
   * Font weight applied to all texts in the Finder.
   * Element-level `fontWeight` settings override it. Default - each element's own style.
   */
  fontWeight?: FontWeight;

  /** Initial volume (0-1) - default is 0.5, 0 is initially muted */
  initialVolume: number;

  /** Volume control UI configuration */
  volumeControl: VolumeControlUIConfig;

  /** Summary UI configuration */
  summary: SummaryUIConfig;

	/** History UI configuration */
  history: HistoryUIConfig;

	/** Filters UI configuration */
	filters: FiltersUIConfig;

	/** Cards counter UI configuration */
	cardsCounter: CardsCounterUIConfig;

	/** Logo UI configuration */
	logo: LogoUIConfig;

	/** Navigation UI configuration */
	navigation: NavigationUIConfig;

	/** Navigation demo tooltip UI configuration */
	navigationDemoTooltip: NavigationDemoTooltipUIConfig;

  /** Card UI configuration */
  card: CardUIConfig;

  /** Tutorial UI configuration */
  tutorial: TutorialUIConfig;

  /** URL button UI configuration */
  urlButton?: UrlButtonUIConfig;

  /** Map UI configuration */
  map?: MapUIConfig;

  /** Bottom navigation bar UI configuration */
  bottomNav?: BottomNavUIConfig;
}
