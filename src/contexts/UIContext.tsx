import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface UIContextType {
  // State
  buttonsVisible: boolean;
  summaryVisible: boolean;
  ctaTooltipVisible: boolean;
  selectedCategories: string[];
  logoVisible: boolean;
  
  // Actions
  showButtons: () => void;
  hideButtons: () => void;
  showSummary: () => void;
  hideSummary: () => void;
  showCtaTooltip: () => void;
  hideCtaTooltip: () => void;
  setSelectedCategories: (categories: string[]) => void;
  toggleLogo: (visible: boolean) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

interface UIProviderProps {
  children: ReactNode;
}

export const UIProvider: React.FC<UIProviderProps> = ({ children }) => {
  const [buttonsVisible, setButtonsVisible] = useState<boolean>(false);
  const [summaryVisible, setSummaryVisible] = useState<boolean>(false);
  const [ctaTooltipVisible, setCtaTooltipVisible] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [logoVisible, setLogoVisible] = useState<boolean>(true);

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

  const value: UIContextType = {
    buttonsVisible,
    summaryVisible,
    ctaTooltipVisible,
    selectedCategories,
    logoVisible,
    showButtons,
    hideButtons,
    showSummary,
    hideSummary,
    showCtaTooltip,
    hideCtaTooltip,
    setSelectedCategories,
    toggleLogo,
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
