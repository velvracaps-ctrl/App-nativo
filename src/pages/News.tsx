import { SEO } from "@/components/SEO";
import Header from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useTranslation } from "react-i18next";
import { useNews } from "@/hooks/useNews";
import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClockIcon, EyeIcon, RefreshIcon, LoaderIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import newsBanner from "@/assets/news-banner.png";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/PullToRefreshIndicator";

const CATEGORIES = ["all", "breaking", "transfer", "injury", "result", "live", "analysis"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

const formatTimeAgo = (date: Date) => {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

const News = () => {
  const { t } = useTranslation();
  const { news, isLoading, syncNews, fetchNews, incrementViews } = useNews();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [syncing, setSyncing] = useState(false);

  const { pull, refreshing, progress } = usePullToRefresh({
    onRefresh: async () => {
      await syncNews();
    },
  });

  const filtered = useMemo(() => {
    if (activeCategory === "all") return news;
    return news.filter((n) => (n.category || "breaking") === activeCategory);
  }, [news, activeCategory]);

  const handleSync = async () => {
    setSyncing(true);
    await syncNews();
    setSyncing(false);
  };

  const handleArticleClick = (id: string, url: string | null) => {
    incrementViews(id);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <SEO
        title={t('news.seoTitle')}
        description={t('news.seoDescription')}
        keywords={t('news.seoKeywords')}
      />
      <div className="relative min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background pb-20 md:pb-6">
        <PullToRefreshIndicator pull={pull} refreshing={refreshing || syncing} progress={progress} />
        <Header />

        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -right-32 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <main className="container mx-auto px-4 py-6 space-y-4">
          {/* Banner de Notícias */}
          <div className="relative overflow-hidden rounded-2xl border border-border/50 shadow-lg">
            <img
              src={newsBanner}
              alt="Mascote TipsterMax lendo notícias do mundo do esporte"
              className="w-full h-28 sm:h-36 md:h-44 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-primary font-semibold mb-1">
                Central de Notícias
              </p>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-foreground leading-tight">
                Tudo que move o jogo, em tempo real
              </h2>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Notícias</h1>
              <p className="text-sm text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? "notícia" : "notícias"}
              </p>
            </div>
            <Button onClick={handleSync} disabled={syncing} variant="outline" size="sm">
              {syncing ? (
                <LoaderIcon className="h-4 w-4 animate-spin" size={16} />
              ) : (
                <RefreshIcon className="h-4 w-4 mr-2" size={16} />
              )}
              Sincronizar
            </Button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={activeCategory === cat ? "default" : "outline"}
                onClick={() => setActiveCategory(cat)}
                className="capitalize whitespace-nowrap"
              >
                {cat === "all" ? "Todas" : cat}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoaderIcon className="h-6 w-6 animate-spin text-muted-foreground" size={24} />
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              Nenhuma notícia encontrada nesta categoria.
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filtered.map((item) => {
                const ts = item.published_at ? new Date(item.published_at) : new Date();
                return (
                  <Card
                    key={item.id}
                    onClick={() => handleArticleClick(item.id, item.source_url)}
                    className={cn(
                      "p-4 cursor-pointer hover:border-primary/50 transition-colors group",
                      "flex gap-3"
                    )}
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt=""
                        loading="lazy"
                        className="w-20 h-20 rounded-md object-cover flex-shrink-0 bg-muted"
                        onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                      />
                    )}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-[0.6rem] capitalize">
                          {item.category || "breaking"}
                        </Badge>
                        {item.source && (
                          <span className="text-[0.65rem] text-muted-foreground truncate">
                            {item.source}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      {item.summary && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{item.summary}</p>
                      )}
                      <div className="flex items-center gap-3 pt-1">
                        <span className="flex items-center gap-1 text-[0.65rem] text-muted-foreground">
                          <ClockIcon className="h-3 w-3" size={12} />
                          {formatTimeAgo(ts)}
                        </span>
                        {item.views ? (
                          <span className="flex items-center gap-1 text-[0.65rem] text-muted-foreground">
                            <EyeIcon className="h-3 w-3" size={12} />
                            {item.views}
                          </span>
                        ) : null}
                        <ChevronRightIcon
                          className="h-3 w-3 text-muted-foreground ml-auto"
                          size={12}
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </main>

        <BottomNavigation />
      </div>
    </>
  );
};

export default News;
