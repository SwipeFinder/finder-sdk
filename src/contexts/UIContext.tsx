import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { useData } from './DataContext';

interface UIContextType {
  // State
  buttonsVisible: boolean;
  summaryVisible: boolean;
  ctaTooltipVisible: boolean;
  selectedCategories: string[];
  logoVisible: boolean;
  tutorialVisible: boolean;
  isFiltersDrawerOpen: boolean;
  // Actions
  showButtons: () => void;
  hideButtons: () => void;
  showSummary: () => void;
  hideSummary: () => void;
  showCtaTooltip: () => void;
  hideCtaTooltip: () => void;
  setSelectedCategories: (categories: string[]) => void;
  toggleLogo: (visible: boolean) => void;
  showTutorial: () => void;
  hideTutorial: () => void;
  openFiltersDrawer: () => void;
  closeFiltersDrawer: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

interface UIProviderProps {
  children: ReactNode;
}

export const UIProvider: React.FC<UIProviderProps> = ({ children }) => {
  const { finder } = useData();
  const [buttonsVisible, setButtonsVisible] = useState<boolean>(false);
  const [summaryVisible, setSummaryVisible] = useState<boolean>(false);
  const [ctaTooltipVisible, setCtaTooltipVisible] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [logoVisible, setLogoVisible] = useState<boolean>(true);
  const [tutorialVisible, setTutorialVisible] = useState<boolean>(false);
  const [isFiltersDrawerOpen, setIsFiltersDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    console.log('finder?.navigation?.tutorial', finder?.tutorial);
    setTutorialVisible(finder?.tutorial?.enabled ?? false);
  }, [
    finder?.tutorial?.enabled,
    finder?.tutorial?.size,
    finder?.tutorial?.color,
    finder?.tutorial?.opacity,
    finder?.tutorial?.verticalPosition
  ]);

  console.log('tutorialVisible3', tutorialVisible);

  const showButtons = useCallback(() => {
    setButtonsVisible(true);
  }, []);

  const hideButtons = useCallback(() => {
    setButtonsVisible(false);
  }, []);

  const showSummary = useCallback(() => {
    setSummaryVisible(true);
  }, []);

  const hideSummary = useCallback(() => {
    setSummaryVisible(false);
  }, []);

  const showCtaTooltip = useCallback(() => {
    setCtaTooltipVisible(true);
  }, []);

  const hideCtaTooltip = useCallback(() => {
    setCtaTooltipVisible(false);
  }, []);

  const toggleLogo = useCallback((visible: boolean) => {
    setLogoVisible(visible);
  }, []);

  const showTutorial = useCallback(() => {
    setTutorialVisible(true);
  }, []);

  const hideTutorial = useCallback(() => {
    setTutorialVisible(false);
  }, []);

  const openFiltersDrawer = useCallback(() => {
    setIsFiltersDrawerOpen(true);
  }, []);

  const closeFiltersDrawer = useCallback(() => {
    setIsFiltersDrawerOpen(false);
  }, []);

  const value: UIContextType = {
    buttonsVisible,
    summaryVisible,
    ctaTooltipVisible,
    selectedCategories,
    logoVisible,
    tutorialVisible,
    isFiltersDrawerOpen,
    showButtons,
    hideButtons,
    showSummary,
    hideSummary,
    showCtaTooltip,
    hideCtaTooltip,
    setSelectedCategories,
    toggleLogo,
    showTutorial,
    hideTutorial,
    openFiltersDrawer,
    closeFiltersDrawer,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

/**
 * Hook to access UIContext
 */
export const useUI = (): UIContextType => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
