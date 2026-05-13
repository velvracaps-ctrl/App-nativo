import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { PageHeader } from "@/components/native/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Página genérica de insights — destino padrão para `ctaHref` de InfoDisclosure
 * quando ainda não existe uma rota dedicada. Garante navegação real no desktop
 * com header + botão voltar nativos.
 *
 * Uso: ctaHref={`/insights/${slug}`}
 */
const INSIGHT_CONTENT: Record<string, { title: string; subtitle?: string; description: string; cta?: { label: string; to: string } }> = {
  "win-rate": {
    title: "Taxa de Acerto",
    subtitle: "Como calculamos o seu desempenho",
    description:
      "A taxa de acerto considera todas as suas análises validadas com resultado oficial. Apostas pendentes ou anuladas não entram no cálculo.",
    cta: { label: "Ver estatísticas completas", to: "/stats" },
  },
  profit: {
    title: "Lucro Total",
    subtitle: "Saldo virtual acumulado",
    description:
      "Soma de lucros e prejuízos das suas apostas virtuais. Não envolve dinheiro real — é apenas para acompanhar seu desempenho.",
    cta: { label: "Abrir carteira virtual", to: "/profile" },
  },
  predictions: {
    title: "Análises Realizadas",
    subtitle: "Histórico de palpites",
    description:
      "Quantidade total de análises que você gerou. Quanto mais consistente, melhor sua leitura de mercado.",
    cta: { label: "Ver minhas análises", to: "/stats" },
  },
  streak: {
    title: "Sequência de Acertos",
    subtitle: "Combo atual",
    description:
      "Mantenha acertos consecutivos para subir de nível e desbloquear conquistas exclusivas.",
    cta: { label: "Ver conquistas", to: "/profile" },
  },
  "chain-bets": {
    title: "Apostas em Cadeia",
    subtitle: "Multiplicador de pontos durante a Copa",
    description:
      "Monte cadeias de palpites para multiplicar seus pontos virtuais. A cada acerto consecutivo o multiplicador sobe; um erro zera a cadeia.\n\nDisponível durante a Copa 2026 — você poderá montar cadeias de até 5 jogos com bônus exponencial.",
    cta: { label: "Ir para Copa 2026", to: "/copa-2026" },
  },
  "help-center": {
    title: "Central de Ajuda",
    subtitle: "Tire suas dúvidas sobre o TipsterMax",
    description:
      "Acesse tutoriais, FAQs e o guia rápido de uso do app. Caso não encontre o que precisa, fale direto com nosso suporte por e-mail.\n\nE-mail: suporte@tipstermax.com",
    cta: { label: "Falar com Suporte", to: "/messages" },
  },
  "audio-archive": {
    title: "Briefings em Áudio",
    subtitle: "Arquivo completo",
    description:
      "Veja todos os briefings em áudio publicados, organizados por data. Disponível para assinantes Elite.",
    cta: { label: "Ver planos Elite", to: "/plans" },
  },
  "betting-houses": {
    title: "Casas de Apostas",
    subtitle: "Como o TipsterMax se posiciona",
    description:
      "O TipsterMax é uma plataforma de análises e apostas virtuais — não operamos apostas com dinheiro real. Use nossas análises como referência e jogue com responsabilidade na casa de apostas regulamentada da sua preferência.\n\nDica: comece pelo simulador para validar suas estratégias sem risco.",
    cta: { label: "Abrir simulador", to: "/simulator" },
  },
  "export-stats": {
    title: "Exportar Estatísticas",
    subtitle: "Seus dados, do seu jeito",
    description:
      "A exportação completa do histórico (CSV/PDF) é um recurso Elite. Assinantes Elite podem baixar todas as análises, lucros e taxas de acerto para uso externo.",
    cta: { label: "Ver planos Elite", to: "/plans" },
  },
  "live-activities": {
    title: "Atividades da Comunidade",
    subtitle: "Acompanhe os tipsters em tempo real",
    description:
      "Veja o feed completo de palpites, acertos e streaks ativos publicados pelos analistas que você segue e pelos tipsters em destaque.",
    cta: { label: "Abrir comunidade", to: "/community" },
  },
};

export default function Insight() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const data = INSIGHT_CONTENT[slug] ?? {
    title: "Detalhes em breve",
    subtitle: slug,
    description:
      "Estamos preparando uma página dedicada para esse insight. Volte em breve para ver a análise completa.",
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background pb-24">
      <Header />
      <PageHeader title={data.title} subtitle={data.subtitle} backTo="/" />
      <main className="container mx-auto max-w-2xl px-4 py-6">
        <Card className="p-6 space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {data.description}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {data.cta && (
              <Button onClick={() => navigate(data.cta!.to)} className="w-full sm:w-auto">
                {data.cta.label}
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate(-1)} className="w-full sm:w-auto">
              Voltar
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}