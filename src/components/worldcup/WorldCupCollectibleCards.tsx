import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WCAwardIcon } from "@/components/icons";
import { useTranslation } from "react-i18next";

const WorldCupCollectibleCards = () => {
  const { t } = useTranslation();

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <WCAwardIcon className="h-5 w-5 text-purple-400" />
          {t('worldcup.collectible.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-purple-500/10 flex items-center justify-center">
            <WCAwardIcon className="h-7 w-7 text-purple-400/50" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{t('worldcup.collectible.subtitle')}</p>
            <p className="text-xs text-muted-foreground mt-1">{t('worldcup.collectible.description')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WorldCupCollectibleCards;
