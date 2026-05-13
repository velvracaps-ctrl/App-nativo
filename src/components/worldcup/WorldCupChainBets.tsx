import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  WCLinkIcon,
  WCZapIcon,
} from "@/components/icons";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";

const WorldCupChainBets = () => {
  const card = (
    <Card className="border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-transparent transition-colors hover:border-orange-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <WCLinkIcon className="h-5 w-5 text-orange-400" />
          Apostas em Cadeia
          <Badge variant="secondary" className="ml-auto gap-1 text-[10px]">
            <WCZapIcon className="h-3 w-3" />
            Em breve
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-orange-500/10 flex items-center justify-center">
            <WCLinkIcon className="h-7 w-7 text-orange-400/50" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Multiplique seus ganhos</p>
            <p className="text-xs text-muted-foreground mt-1">
              Monte cadeias de palpites para multiplicar seus pontos. Quanto mais acertos seguidos, maior o multiplicador. Disponível durante a Copa.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <InfoDisclosure
      title="Apostas em Cadeia"
      description="Multiplicador de pontos virtuais (Copa 2026)"
      body={
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            Monte cadeias de até 5 palpites consecutivos. Cada acerto aumenta o multiplicador
            de pontos virtuais; um erro zera a cadeia.
          </p>
          <p>
            Disponível durante a Copa 2026 — abra a aba dedicada para começar a montar suas cadeias
            assim que o torneio iniciar.
          </p>
        </div>
      }
      ctaLabel="Ir para Copa 2026"
      ctaHref="/insights/chain-bets"
    >
      {card}
    </InfoDisclosure>
  );
};

export default WorldCupChainBets;
