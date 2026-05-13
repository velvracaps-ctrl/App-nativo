import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNews, NewsArticle } from "@/hooks/useNews";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  TrendUpIcon,
  AlertIcon,
  ZapIcon,
  FlameIcon,
  EyeIcon,
  ChevronRightIcon,
  ClockIcon,
  RefreshIcon,
  LoaderIcon,
} from "@/components/icons";

const NewspaperIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M4 10a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M10 6h8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M10 10h8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M10 14h4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

interface NewsItem {
  id: string;
  title: string;
  summary: string | null;
  category: "transfer" | "injury" | "result" | "live" | "breaking" | "analysis";
  timestamp: Date;
  source?: string | null;
  sourceUrl?: string | null;
  imageUrl?: string | null;
  priority: "high" | "medium" | "low";
  views?: number | null;
}

function convertToNewsItem(article: NewsArticle): NewsItem {
  const category = (article.category || "breaking") as NewsItem["category"];
  const priority = (article.priority || "medium") as NewsItem["priority"];

  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    category: ["transfer", "injury", "result", "live", "breaking", "analysis"].includes(category)
      ? category
      : "breaking",
    timestamp: article.published_at ? new Date(article.published_at) : new Date(),
    source: article.source,
    sourceUrl: article.source_url,
    imageUrl: article.image_url,
    priority: ["high", "medium", "low"].includes(priority) ? priority : "medium",
    views: article.views,
  };
}

type Category = "transfer" | "injury" | "result" | "live" | "breaking" | "analysis";

const formatTimeAgo = (
  timestamp: Date,
  t: (key: string, options?: Record<string, unknown>) => string
): string => {
  const now = new Date();
  const diffInSeconds = Math.floor(now.getTime() - timestamp.getTime()) / 1000;

  if (diffInSeconds < 60) return t("news.time.now");

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return t("news.time.minutesAgo", { count: diffInMinutes });

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return t("news.time.hoursAgo", { count: diffInHours });

  const diffInDays = Math.floor(diffInHours / 24);
  return t("news.time.daysAgo", { count: diffInDays });
};

const formatViews = (views: number | undefined): string => {
  if (!views) return "0";
  if (views < 1000) return views.toString();
  if (views < 1000000) return `${(views / 1000).toFixed(1)}K`;
  return `${(views / 1000000).toFixed(1)}M`;
};

interface BreakingNewsProps {
  className?: string;
  category?: Category;
  limit?: number;
}

export const BreakingNews = ({ className, category, limit = 5 }: BreakingNewsProps) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { t } = useTranslation();
  const { news: fetchedNews, isLoading, fetchNews } = useNews();

  const news = useMemo(() => {
    let converted = fetchedNews.map(convertToNewsItem);
    if (category) converted = converted.filter((n) => n.category === category);
    return converted.slice(0, limit);
  }, [fetchedNews, category, limit]);

  const getCategoryConfig = (categoryValue: Category) => {
    switch (categoryValue) {
      case "transfer":
        return { label: t("news.categories.transfer"), icon: TrendUpIcon };
      case "injury":
        return { label: t("news.categories.injury"), icon: AlertIcon };
      case "result":
        return { label: t("news.categories.result"), icon: NewspaperIcon };
      case "live":
        return { label: t("news.categories.live"), icon: ZapIcon };
      case "breaking":
        return { label: t("news.categories.breaking"), icon: FlameIcon };
      case "analysis":
        return { label: t("news.categories.analysis"), icon: EyeIcon };
      default:
        return { label: t("news.categories.default"), icon: NewspaperIcon };
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchNews();
      toast.success(t("news.messages.updated"));
    } catch (error) {
      console.error("Error refreshing news:", error);
      toast.error(t("news.messages.error"));
    } finally {
      setIsRefreshing(false);
    }
  };

  const categoryConfig = useMemo(() => getCategoryConfig(category || "breaking"), [category, t]);

  return (
    <Card className={cn("w-full", className)}>
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <categoryConfig.icon className="h-4 w-4" size={16} />
          <h2 className="text-sm font-semibold">{categoryConfig.label}</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? <LoaderIcon className="h-4 w-4 animate-spin" size={16} /> : <RefreshIcon className="h-4 w-4" size={16} />}
        </Button>
      </div>

      {isLoading ? (
        <div className="p-4 flex items-center justify-center">
          <p className="text-sm text-muted-foreground animate-pulse">{t("news.loading")}</p>
        </div>
      ) : (
        <ScrollArea className="h-[300px] w-full">
          {news.length > 0 ? (
            news.map((item) => (
              <div key={item.id} className="px-4 py-3 border-b last:border-b-0">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium line-clamp-2">{item.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{item.summary}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <ClockIcon className="h-3 w-3 text-muted-foreground" size={12} />
                      <span className="text-[0.65rem] text-muted-foreground">{formatTimeAgo(item.timestamp, t)}</span>
                      {item.views && (
                        <>
                          <EyeIcon className="h-3 w-3 text-muted-foreground" size={12} />
                          <span className="text-[0.65rem] text-muted-foreground">{formatViews(item.views)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <ChevronRightIcon className="h-4 w-4 text-muted-foreground" size={16} />
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">{t("news.empty")}</p>
            </div>
          )}
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      )}
    </Card>
  );
};
