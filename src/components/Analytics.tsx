import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Sistema de analytics leve e privacy-first
export const useAnalytics = () => {
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.PROD) {
      // Track page views
      trackEvent('page_view', {
        path: location.pathname,
        title: document.title,
      });
    }
  }, [location]);
};

export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  if (import.meta.env.DEV) return; // Não trackear em desenvolvimento

  try {
    // Pode integrar com Plausible, Umami ou similar
    if (typeof window !== 'undefined' && (window as any).plausible) {
      (window as any).plausible(eventName, { props: properties });
    }
  } catch (error) {
    // Silently fail - analytics não deve quebrar a app
  }
};

export const trackMatchView = (matchId: string, league: string) => {
  trackEvent('match_viewed', { matchId, league });
};

export const trackPredictionView = (matchId: string, isPremium: boolean) => {
  trackEvent('prediction_viewed', { matchId, isPremium });
};

export const trackBetPlaced = (amount: number, odds: number) => {
  trackEvent('virtual_bet_placed', { amount, odds });
};
