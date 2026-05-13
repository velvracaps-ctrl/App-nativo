import Header from "@/components/Header";
import { SEO } from "@/components/SEO";
import { useTranslation } from "react-i18next";

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <SEO 
        title="Política de Privacidade"
        description="Política de privacidade e proteção de dados do ApostaMax"
        path="/privacy"
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Política de Privacidade</h1>
        
        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Informações que Coletamos</h2>
            <p className="text-muted-foreground">
              Coletamos informações que você nos fornece diretamente, incluindo:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Nome e informações de contato</li>
              <li>Informações de conta e autenticação</li>
              <li>Histórico de apostas virtuais</li>
              <li>Preferências e configurações</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Como Usamos Suas Informações</h2>
            <p className="text-muted-foreground">
              Utilizamos suas informações para:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Fornecer e melhorar nossos serviços</li>
              <li>Personalizar sua experiência</li>
              <li>Enviar notificações importantes</li>
              <li>Analisar o uso da plataforma</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Compartilhamento de Dados</h2>
            <p className="text-muted-foreground">
              Não vendemos suas informações pessoais. Podemos compartilhar dados apenas:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Com seu consentimento</li>
              <li>Para cumprir obrigações legais</li>
              <li>Com provedores de serviços confiáveis</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Seus Direitos (LGPD/GDPR)</h2>
            <p className="text-muted-foreground">
              Você tem direito a:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Acessar seus dados pessoais</li>
              <li>Corrigir informações incorretas</li>
              <li>Solicitar exclusão de dados</li>
              <li>Exportar suas informações</li>
              <li>Revogar consentimento a qualquer momento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Cookies</h2>
            <p className="text-muted-foreground">
              Usamos cookies e tecnologias similares para melhorar sua experiência. 
              Você pode controlar o uso de cookies através das configurações do seu navegador.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Segurança</h2>
            <p className="text-muted-foreground">
              Implementamos medidas de segurança adequadas para proteger suas informações 
              contra acesso não autorizado, alteração, divulgação ou destruição.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Contato</h2>
            <p className="text-muted-foreground">
              Para exercer seus direitos ou esclarecer dúvidas sobre privacidade, 
              entre em contato conosco em: privacy@apostamax.com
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
