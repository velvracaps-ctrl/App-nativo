import { useTranslation } from 'react-i18next';
import { useReferral } from '@/hooks/useReferral';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsersIcon } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const CopyIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);

const ShareIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8.59 13.51L15.42 17.49" stroke="currentColor" strokeWidth={1.5} />
    <path d="M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);

const GiftIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="8" width="18" height="14" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 8V22" stroke="currentColor" strokeWidth={1.5} />
    <path d="M3 12H21" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 8C12 8 12 6 10 4C8 2 5 3 5 5C5 7 7 8 9 8" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 8C12 8 12 6 14 4C16 2 19 3 19 5C19 7 17 8 15 8" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);

export const ReferralCard = () => {
  const { t } = useTranslation();
  const { referralCode, referralCount, loading, copyReferralCode, shareReferralLink } = useReferral();

  if (loading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-20 w-full" />
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5">
      <div className="flex items-center gap-2 mb-4">
<GiftIcon size={24} className="text-primary" />
        <h3 className="text-xl font-bold">{t('referral.title')}</h3>
      </div>

      <p className="text-muted-foreground mb-6">
        {t('referral.earnRewards')}
      </p>

      <div className="bg-background rounded-lg p-4 mb-4">
        <p className="text-xs text-muted-foreground mb-2">
          {t('referral.yourCode')}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-mono font-bold tracking-wider">
            {referralCode}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={copyReferralCode}>
<CopyIcon size={16} />
            </Button>
            <Button size="sm" onClick={shareReferralLink}>
              <ShareIcon size={16} />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <UsersIcon size={16} />
        <span>{referralCount} amigos indicados</span>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-2xl">1️⃣</span>
          </div>
          <p className="text-xs text-muted-foreground">{t('referral.step1')}</p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-2xl">2️⃣</span>
          </div>
          <p className="text-xs text-muted-foreground">{t('referral.step2')}</p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-2xl">3️⃣</span>
          </div>
          <p className="text-xs text-muted-foreground">{t('referral.step3')}</p>
        </div>
      </div>
    </Card>
  );
};
