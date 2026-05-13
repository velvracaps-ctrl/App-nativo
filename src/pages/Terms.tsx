import Header from "@/components/Header";
import { SEO } from "@/components/SEO";
import { useTranslation } from "react-i18next";

export default function TermsPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <SEO 
        title="Termos de Serviço"
        description="Termos e condições de uso do ApostaMax"
        path="/terms"
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Termos de Serviço</h1>
        
        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Aceitação dos Termos</h2>
            <p className="text-muted-foreground">
              Ao acessar e usar o ApostaMax, você concorda em cumprir estes Termos de Serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Descrição do Serviço</h2>
            <p className="text-muted-foreground">
              O ApostaMax fornece análises preditivas baseadas em IA para eventos esportivos. 
              Nossas previsões são apenas para fins informativos e educacionais.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Responsabilidade do Usuário</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Você deve ter pelo menos 18 anos para usar nossos serviços</li>
              <li>É proibido o uso da plataforma para atividades ilegais</li>
              <li>Você é responsável por manter a segurança de sua conta</li>
              <li>Apostas reais devem ser feitas apenas em plataformas licenciadas</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Isenção de Responsabilidade</h2>
            <p className="text-muted-foreground">
              Nossas previsões são baseadas em análise de dados e não garantem resultados. 
              O ApostaMax não se responsabiliza por perdas financeiras decorrentes do uso de nossas análises.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Propriedade Intelectual</h2>
            <p className="text-muted-foreground">
              Todo o conteúdo, incluindo textos, gráficos, logos e software, é propriedade do 
              ApostaMax e protegido por leis de direitos autorais.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Modificações do Serviço</h2>
            <p className="text-muted-foreground">
              Reservamo-nos o direito de modificar ou descontinuar o serviço a qualquer momento, 
              com ou sem aviso prévio.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Jogo Responsável</h2>
            <p className="text-muted-foreground">
              Incentivamos o jogo responsável. Se você ou alguém que conhece tem problemas com 
              jogos de azar, procure ajuda profissional.
            </p>
          </section>

          <section>
            <p className="text-sm text-muted-foreground">
              Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
