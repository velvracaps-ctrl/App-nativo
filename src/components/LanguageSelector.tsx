import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

const GlobeIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn('text-current', className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5} />
    <path d="M2 12H22" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 2C14.5 4.5 16 8 16 12C16 16 14.5 19.5 12 22C9.5 19.5 8 16 8 12C8 8 9.5 4.5 12 2Z" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);

const languages = [
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
];

export const LanguageSelector = () => {
  const { i18n, t } = useTranslation();

  const normalizedLanguage = (i18n.resolvedLanguage || i18n.language || 'pt').split('-')[0];
  const currentLanguage = languages.find((lang) => lang.code === normalizedLanguage) || languages[0];

  useEffect(() => {
    document.documentElement.dir = normalizedLanguage === 'ar' ? 'rtl' : 'ltr';
  }, [normalizedLanguage]);

  const handleChange = (code: string) => {
    void i18n.changeLanguage(code);
    localStorage.setItem('i18nextLng', code);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10 gap-1.5">
          <span className="text-xl leading-none">{currentLanguage.flag}</span>
          <span className="hidden sm:inline text-xs font-medium">{currentLanguage.code.toUpperCase()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 bg-background">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <GlobeIcon size={14} />
            {t('language.selectorLabel')}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="max-h-[320px]">
          {languages.map((language) => (
            <DropdownMenuItem
              key={language.code}
              onClick={() => handleChange(language.code)}
              className={cn(
                'gap-2.5 cursor-pointer',
                normalizedLanguage === language.code && 'bg-primary/10 text-primary font-semibold'
              )}
            >
              <span className="text-base leading-none">{language.flag}</span>
              <span className="flex-1">{language.name}</span>
              {normalizedLanguage === language.code && <span className="text-primary text-sm">✓</span>}
            </DropdownMenuItem>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
