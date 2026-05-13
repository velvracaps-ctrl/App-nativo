import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { TrophyIcon, TargetIcon, TrendUpIcon, CheckCircleIcon, LoaderIcon, FlameIcon } from '@/components/icons';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getBadgeImage } from '@/utils/badgeImages';

// Local icon definitions
const Share2Icon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.59 13.51L15.42 17.49" stroke="currentColor" strokeWidth={1.5} />
    <path d="M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth={1.5} />
  </svg>
);

const DownloadIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 15V3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const PaletteIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="13.5" cy="6.5" r="2" fill="currentColor"/>
    <circle cx="17.5" cy="10.5" r="2" fill="currentColor"/>
    <circle cx="8.5" cy="7.5" r="2" fill="currentColor"/>
    <circle cx="6.5" cy="12.5" r="2" fill="currentColor"/>
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

const SmartphoneIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M12 18h.01" stroke="currentColor" strokeWidth={2} strokeLinecap="round"/>
  </svg>
);

const SquareIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

const StarIcon = ({ className, size = 24, fill }: { className?: string; size?: number; fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || "none"} className={cn("text-current", className)}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface ShareableProfileCardProps {
  profile: {
    full_name?: string | null;
    avatar_url?: string | null;
    created_at?: string | null;
    bio?: string | null;
    favorite_team?: string | null;
  };
  stats: {
    totalBets: number;
    wonBets: number;
    lostBets: number;
    winRate: number;
    streak?: number;
  };
  badges: Array<{ icon: string; name: string }>;
  rank?: number;
}

type TemplateKey = 'neon' | 'glass' | 'sunset' | 'midnight' | 'emerald' | 'fire' | 'aurora' | 'royal';
type FormatKey = 'square' | 'story';

interface Template {
  name: string;
  gradient: string;
  accent: string;
  textColor: string;
  glowColor: string;
  pattern: 'circles' | 'grid' | 'waves' | 'stars' | 'none';
}

const TEMPLATES: Record<TemplateKey, Template> = {
  neon: {
    name: 'Neon',
    gradient: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b4e 100%)',
    accent: 'from-cyan-400 via-purple-500 to-pink-500',
    textColor: 'text-white',
    glowColor: 'rgba(139, 92, 246, 0.5)',
    pattern: 'grid',
  },
  glass: {
    name: 'Glass',
    gradient: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
    accent: 'from-white/80 to-white/40',
    textColor: 'text-white',
    glowColor: 'rgba(255, 255, 255, 0.2)',
    pattern: 'circles',
  },
  sunset: {
    name: 'Sunset',
    gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 30%, #ff4757 70%, #c44569 100%)',
    accent: 'from-yellow-200 to-orange-300',
    textColor: 'text-white',
    glowColor: 'rgba(255, 107, 53, 0.5)',
    pattern: 'waves',
  },
  midnight: {
    name: 'Midnight',
    gradient: 'linear-gradient(135deg, #0c0c1e 0%, #1e1e3f 50%, #2a2a5a 100%)',
    accent: 'from-blue-400 to-indigo-500',
    textColor: 'text-white',
    glowColor: 'rgba(99, 102, 241, 0.5)',
    pattern: 'stars',
  },
  emerald: {
    name: 'Emerald',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #059669 100%)',
    accent: 'from-emerald-300 to-teal-400',
    textColor: 'text-white',
    glowColor: 'rgba(16, 185, 129, 0.5)',
    pattern: 'waves',
  },
  fire: {
    name: 'Fire',
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 40%, #dc2626 70%, #f97316 100%)',
    accent: 'from-yellow-300 to-orange-400',
    textColor: 'text-white',
    glowColor: 'rgba(239, 68, 68, 0.5)',
    pattern: 'none',
  },
  aurora: {
    name: 'Aurora',
    gradient: 'linear-gradient(135deg, #1e3a5f 0%, #0d9488 40%, #7c3aed 70%, #db2777 100%)',
    accent: 'from-teal-300 via-purple-300 to-pink-300',
    textColor: 'text-white',
    glowColor: 'rgba(124, 58, 237, 0.5)',
    pattern: 'circles',
  },
  royal: {
    name: 'Royal',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
    accent: 'from-amber-300 to-yellow-500',
    textColor: 'text-white',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    pattern: 'stars',
  },
};

const FORMATS: Record<FormatKey, { name: string; icon: React.ReactNode; aspect: string; width: number; height: number }> = {
  square: { name: 'Quadrado', icon: <SquareIcon className="h-4 w-4" />, aspect: '1/1', width: 400, height: 400 },
  story: { name: 'Story', icon: <SmartphoneIcon className="h-4 w-4" />, aspect: '9/16', width: 360, height: 640 },
};

const ShareableProfileCard: React.FC<ShareableProfileCardProps> = ({
  profile,
  stats,
  badges,
  rank
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey>('neon');
  const [selectedFormat, setSelectedFormat] = useState<FormatKey>('square');
  const { toast } = useToast();

  const displayName = profile.full_name || 'Tipster';
  const initials = displayName.slice(0, 2).toUpperCase();
  const topBadges = badges.slice(0, 4);
  const template = TEMPLATES[selectedTemplate];
  const format = FORMATS[selectedFormat];

  const generateImage = async (): Promise<Blob | null> => {
    if (!cardRef.current) return null;

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#1a1a2e',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
      });
    } catch (error) {
      console.error('Error generating image:', error);
      return null;
    }
  };

  const handleDownload = async () => {
    setIsGenerating(true);
    try {
      const blob = await generateImage();
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tipster-${displayName.toLowerCase().replace(/\s+/g, '-')}-${selectedFormat}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast({
          title: 'Card baixado!',
          description: 'Compartilhe nas suas redes sociais.',
        });
      }
    } catch (error) {
      toast({
        title: 'Erro ao gerar imagem',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = async () => {
    setIsGenerating(true);
    try {
      const blob = await generateImage();
      if (blob && navigator.share) {
        const file = new File([blob], 'tipster-card.png', { type: 'image/png' });
        await navigator.share({
          title: `${displayName} - Tipster Stats`,
          text: `🎯 ${stats.winRate.toFixed(1)}% de precisão com ${stats.totalBets} palpites! ${rank ? `🏆 #${rank} no ranking` : ''}`,
          files: [file],
        });
      } else {
        const text = `🎯 ${displayName} - Tipster Stats\n\n📊 ${stats.totalBets} palpites\n✅ ${stats.wonBets} acertos\n📈 ${stats.winRate.toFixed(1)}% precisão\n${rank ? `🏆 #${rank} no ranking` : ''}${stats.streak ? `\n🔥 ${stats.streak} seguidas` : ''}`;
        await navigator.clipboard.writeText(text);
        toast({
          title: 'Texto copiado!',
          description: 'Cole nas suas redes sociais.',
        });
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        toast({
          title: 'Erro ao compartilhar',
          description: 'Tente baixar a imagem.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const getAccuracyColor = () => {
    if (stats.winRate >= 70) return 'from-emerald-400 to-green-500';
    if (stats.winRate >= 50) return 'from-amber-400 to-yellow-500';
    return 'from-orange-400 to-red-500';
  };

  const getRankBadge = () => {
    if (!rank) return null;
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const renderPattern = () => {
    switch (template.pattern) {
      case 'grid':
        return (
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: '30px 30px',
            }} />
          </div>
        );
      case 'circles':
        return (
          <div className="absolute inset-0 opacity-10 overflow-hidden">
            <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full border border-white/30" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full border border-white/20" />
            <div className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full border border-white/10 -translate-x-1/2 -translate-y-1/2" />
          </div>
        );
      case 'waves':
        return (
          <div className="absolute inset-0 opacity-10 overflow-hidden">
            <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 400 100" preserveAspectRatio="none">
              <path d="M0,50 C100,80 200,20 400,50 L400,100 L0,100 Z" fill="white" fillOpacity="0.2" />
              <path d="M0,60 C150,90 250,30 400,60 L400,100 L0,100 Z" fill="white" fillOpacity="0.1" />
            </svg>
          </div>
        );
      case 'stars':
        return (
          <div className="absolute inset-0 opacity-20 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <StarIcon 
                key={i} 
                className="absolute text-white/40" 
                size={8 + Math.random() * 8}
                fill="currentColor"
              />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  const isStory = selectedFormat === 'story';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2Icon className="h-4 w-4" />
          Compartilhar Card
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PaletteIcon className="h-5 w-5 text-primary" />
            Card Compartilhável
          </DialogTitle>
        </DialogHeader>

        {/* Format Selector */}
        <div className="mb-3">
          <p className="text-sm text-muted-foreground mb-2">Formato:</p>
          <div className="flex gap-2">
            {(Object.keys(FORMATS) as FormatKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFormat(key)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg border transition-all',
                  selectedFormat === key 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-border hover:border-primary/50'
                )}
              >
                {FORMATS[key].icon}
                <span className="text-sm font-medium">{FORMATS[key].name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Template Selector */}
        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">Tema:</p>
          <div className="grid grid-cols-8 gap-2">
            {(Object.keys(TEMPLATES) as TemplateKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedTemplate(key)}
                className={cn(
                  'h-10 rounded-lg transition-all duration-200 relative overflow-hidden',
                  selectedTemplate === key 
                    ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' 
                    : 'hover:scale-105 opacity-80 hover:opacity-100'
                )}
                style={{ background: TEMPLATES[key].gradient }}
                title={TEMPLATES[key].name}
              >
                <div className={cn('absolute inset-0 bg-gradient-to-r opacity-50', TEMPLATES[key].accent)} />
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {template.name}
          </p>
        </div>

        {/* Card Preview Container */}
        <div className="flex justify-center">
          {/* Shareable Card */}
          <div
            ref={cardRef}
            className={cn(
              "relative overflow-hidden rounded-3xl animate-fade-in",
              template.textColor
            )}
            style={{
              background: selectedTemplate === 'glass' 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : template.gradient,
              width: format.width,
              height: format.height,
              boxShadow: `0 25px 50px -12px ${template.glowColor}`,
            }}
          >
            {/* Glass overlay for glass template */}
            {selectedTemplate === 'glass' && (
              <div 
                className="absolute inset-4 rounded-2xl backdrop-blur-xl"
                style={{ 
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
            )}

            {/* Background Pattern */}
            {renderPattern()}

            {/* Gradient Orbs */}
            <div 
              className="absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl opacity-30"
              style={{ background: `linear-gradient(135deg, ${template.glowColor}, transparent)` }}
            />
            <div 
              className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl opacity-20"
              style={{ background: `linear-gradient(135deg, transparent, ${template.glowColor})` }}
            />

            {/* Content */}
            <div className={cn(
              "relative z-10 h-full flex flex-col",
              isStory ? "p-6" : "p-5"
            )}>
              {/* Header */}
              <div className={cn(
                "flex items-center gap-4",
                isStory ? "mb-8" : "mb-4"
              )}>
                <div className="relative">
                  <div 
                    className={cn(
                      "absolute inset-0 rounded-full blur-md opacity-60 bg-gradient-to-r",
                      template.accent
                    )}
                  />
                  <Avatar className={cn(
                    "relative ring-2 ring-white/30 shadow-2xl",
                    isStory ? "h-20 w-20" : "h-16 w-16"
                  )}>
                    {profile.avatar_url && <AvatarImage src={profile.avatar_url} />}
                    <AvatarFallback className="bg-white/20 text-white text-xl font-bold backdrop-blur-sm">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className={cn(
                      "font-bold truncate",
                      isStory ? "text-2xl" : "text-xl"
                    )}>{displayName}</h3>
                    {rank && rank <= 3 && (
                      <span className="text-2xl">{getRankBadge()}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-white/70 text-sm">Tipster Verificado</span>
                    {rank && rank > 3 && (
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r",
                        template.accent
                      )}>
                        #{rank}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio (Story format only) */}
              {isStory && profile.bio && (
                <p className="text-white/70 text-sm mb-6 line-clamp-2 italic">
                  "{profile.bio}"
                </p>
              )}

              {/* Main Stats */}
              <div className={cn(
                "grid gap-3 flex-1",
                isStory ? "grid-cols-2" : "grid-cols-3"
              )}>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                  <TargetIcon className="h-5 w-5 mx-auto mb-2 opacity-80" />
                  <p className={cn("font-bold", isStory ? "text-3xl" : "text-2xl")}>{stats.totalBets}</p>
                  <p className="text-xs opacity-70 mt-1">Palpites</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                  <CheckCircleIcon className="h-5 w-5 mx-auto mb-2 opacity-80" />
                  <p className={cn("font-bold", isStory ? "text-3xl" : "text-2xl")}>{stats.wonBets}</p>
                  <p className="text-xs opacity-70 mt-1">Acertos</p>
                </div>
                {isStory ? (
                  <>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                      <TrendUpIcon className="h-5 w-5 mx-auto mb-2 opacity-80" />
                      <p className={cn("font-bold text-3xl bg-gradient-to-r bg-clip-text text-transparent", getAccuracyColor())}>
                        {stats.winRate.toFixed(1)}%
                      </p>
                      <p className="text-xs opacity-70 mt-1">Precisão</p>
                    </div>
                    {stats.streak !== undefined && stats.streak > 0 && (
                      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                        <FlameIcon className="h-5 w-5 mx-auto mb-2 text-orange-400" />
                        <p className="text-3xl font-bold text-orange-400">{stats.streak}</p>
                        <p className="text-xs opacity-70 mt-1">Sequência</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                    <TrendUpIcon className="h-5 w-5 mx-auto mb-2 opacity-80" />
                    <p className={cn("font-bold text-2xl bg-gradient-to-r bg-clip-text text-transparent", getAccuracyColor())}>
                      {stats.winRate.toFixed(1)}%
                    </p>
                    <p className="text-xs opacity-70 mt-1">Precisão</p>
                  </div>
                )}
              </div>

              {/* Badges Section */}
              {topBadges.length > 0 && (
                <div className={cn("mt-auto", isStory ? "pt-6" : "pt-4")}>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {topBadges.map((badge, idx) => (
                      <div 
                        key={idx}
                        className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10"
                        title={badge.name}
                      >
                        <img 
                          src={getBadgeImage(badge.name)} 
                          alt={badge.name}
                          className="w-6 h-6 object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ))}
                    {badges.length > 4 && (
                      <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10 text-xs font-bold">
                        +{badges.length - 4}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Branding */}
              <div className={cn(
                "flex items-center justify-center gap-2 mt-4",
                isStory ? "pt-4" : "pt-2"
              )}>
                <TrophyIcon className="h-4 w-4 opacity-60" />
                <span className="text-xs opacity-60 font-medium tracking-wide">TipsterMax</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-4">
          <Button 
            onClick={handleDownload} 
            disabled={isGenerating}
            className="flex-1 gap-2"
            variant="outline"
          >
            {isGenerating ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <DownloadIcon className="h-4 w-4" />
            )}
            Baixar
          </Button>
          <Button 
            onClick={handleShare} 
            disabled={isGenerating}
            className="flex-1 gap-2"
          >
            {isGenerating ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <Share2Icon className="h-4 w-4" />
            )}
            Compartilhar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareableProfileCard;
