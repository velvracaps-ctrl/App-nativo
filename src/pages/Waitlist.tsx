import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWaitlist } from "@/hooks/useWaitlist";
import { toast } from "sonner";
import { CheckIcon, UsersIcon, SparkleIcon, TrophyIcon, TrendUpIcon } from "@/components/icons";
import { motion } from "framer-motion";
import tipsterLogo from "@/assets/tipstermax-logo.png";

const Waitlist = () => {
  const navigate = useNavigate();
  const { addToWaitlist } = useWaitlist();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [position, setPosition] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    reason: "",
    referral_source: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.full_name.trim() || !formData.email.trim()) {
      toast.error("Preencha nome e email");
      return;
    }

    setLoading(true);
    try {
      const result = await addToWaitlist({
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        reason: formData.reason,
        referral_source: formData.referral_source,
      });

      if (result.success) {
        setPosition(result.position);
        setSubmitted(true);
        toast.success("🎉 Cadastro realizado com sucesso!");
      } else {
        toast.info(`Este email já está na fila! Posição: #${result.position}`);
        setPosition(result.position);
        setSubmitted(true);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error("Erro ao cadastrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: TrophyIcon, text: "Análises de IA com +78% de precisão" },
    { icon: TrendUpIcon, text: "Predições em tempo real" },
    { icon: SparkleIcon, text: "Acesso exclusivo a apostas premium" },
    { icon: UsersIcon, text: "Comunidade ativa de tipsters" },
  ];

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                <CheckIcon size={40} className="text-primary" />
              </div>
              <CardTitle className="text-2xl">Você está na lista! 🎉</CardTitle>
              <CardDescription>
                Obrigado por se cadastrar no TipsterMax
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted rounded-xl p-6">
                <p className="text-muted-foreground text-sm mb-2">Sua posição na fila</p>
                <p className="text-5xl font-bold text-primary">#{position}</p>
              </div>
              <p className="text-muted-foreground text-sm">
                Você receberá um email quando for sua vez de acessar o aplicativo.
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/')}
              >
                Voltar ao início
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={tipsterLogo} alt="TipsterMax" className="h-10 w-10" />
            <span className="font-bold text-xl">TipsterMax</span>
          </div>
          <Button variant="ghost" onClick={() => navigate('/auth')}>
            Já tenho acesso
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Entre na{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Lista de Espera
              </span>
            </h1>
            <p className="text-muted-foreground text-lg mb-8">
              Seja um dos primeiros a acessar o TipsterMax, a plataforma de análises 
              esportivas com inteligência artificial mais avançada do mercado.
            </p>

            <div className="space-y-4 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <feature.icon size={20} className="text-primary" />
                  </div>
                  <span className="text-foreground">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-4 p-4 bg-muted rounded-xl">
              <UsersIcon size={32} className="text-primary" />
              <div>
                <p className="font-semibold">+500 pessoas</p>
                <p className="text-sm text-muted-foreground">já estão na fila</p>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Cadastre-se na Lista</CardTitle>
                <CardDescription>
                  Preencha seus dados para garantir sua vaga
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Nome completo *</Label>
                    <Input
                      id="full_name"
                      placeholder="Seu nome"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone (opcional)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(00) 00000-0000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="referral_source">Como nos conheceu?</Label>
                    <Select
                      value={formData.referral_source}
                      onValueChange={(value) => setFormData({ ...formData, referral_source: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma opção" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="twitter">Twitter/X</SelectItem>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                        <SelectItem value="google">Google</SelectItem>
                        <SelectItem value="indicacao">Indicação de amigo</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reason">Por que quer usar o TipsterMax?</Label>
                    <Textarea
                      id="reason"
                      placeholder="Conte um pouco sobre você e suas expectativas..."
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? "Cadastrando..." : "Entrar na Lista de Espera"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    Ao se cadastrar, você concorda com nossos{" "}
                    <a href="/terms" className="text-primary hover:underline">Termos de Uso</a>
                    {" "}e{" "}
                    <a href="/privacy" className="text-primary hover:underline">Política de Privacidade</a>
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Waitlist;