import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CloseIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

export const CookieConsent = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setTimeout(() => setIsVisible(true), 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-2 right-2 sm:left-4 sm:right-4 md:left-auto md:right-4 z-50 animate-slide-in-bottom max-w-[calc(100vw-1rem)] sm:max-w-md">
      <Card className="p-3 sm:p-4 backdrop-blur-lg bg-background/95 border-primary/20 w-full">
        <div className="flex items-start gap-2 sm:gap-3">
          <div className="flex-1 space-y-2 min-w-0">
            <p className="text-xs sm:text-sm text-muted-foreground">
              {t('gdpr.cookieConsent')}
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              <Button size="sm" onClick={handleAccept} className="text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3">
                {t('gdpr.accept')}
              </Button>
              <Button size="sm" variant="outline" onClick={handleDecline} className="text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3">
                {t('gdpr.decline')}
              </Button>
              <Button size="sm" variant="ghost" asChild className="text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3">
                <a href="/privacy" target="_blank">
                  {t('gdpr.learnMore')}
                </a>
              </Button>
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 flex-shrink-0"
            onClick={handleDecline}
          >
            <CloseIcon size={16} />
          </Button>
        </div>
      </Card>
    </div>
  );
};
