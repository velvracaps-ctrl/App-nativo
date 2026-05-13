import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MailIcon, ArrowLeftIcon, RefreshIcon, CheckCircleIcon, ShieldIcon, LoaderIcon } from '@/components/icons';

interface OTPVerificationProps {
  email: string;
  onVerified: () => void;
  onBack: () => void;
}

export const OTPVerification = ({ email, onVerified, onBack }: OTPVerificationProps) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (countdown > 0 && !canResend) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setCanResend(true);
    }
  }, [countdown, canResend]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast({
        title: '❌ Código incompleto',
        description: 'Digite os 6 dígitos do código.',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'signup'
      });

      if (error) {
        toast({
          title: '❌ Código inválido',
          description: 'O código digitado está incorreto ou expirou.',
          variant: 'destructive'
        });
      } else {
        toast({
          title: '✅ Email verificado!',
          description: 'Sua conta foi confirmada com sucesso.'
        });
        onVerified();
      }
    } catch (err) {
      toast({
        title: '❌ Erro',
        description: 'Ocorreu um erro ao verificar o código.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      });

      if (error) {
        toast({
          title: '❌ Erro ao reenviar',
          description: error.message,
          variant: 'destructive'
        });
      } else {
        toast({
          title: '✅ Código reenviado!',
          description: 'Verifique sua caixa de entrada.'
        });
        setCountdown(60);
        setCanResend(false);
        setOtp('');
      }
    } catch (err) {
      toast({
        title: '❌ Erro',
        description: 'Não foi possível reenviar o código.',
        variant: 'destructive'
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <Card className="bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl shadow-black/20 w-full max-w-md mx-auto">
      <CardHeader className="text-center pb-4">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
          <MailIcon className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Verifique seu email
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Enviamos um código de 6 dígitos para
          <br />
          <span className="font-medium text-foreground">{email}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* OTP Input */}
        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={setOtp}
            onComplete={handleVerify}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="w-11 h-12 text-lg font-semibold rounded-xl border-border/50 bg-background/50"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        {/* Verify Button */}
        <Button
          onClick={handleVerify}
          className="w-full h-12 font-semibold"
          disabled={loading || otp.length !== 6}
        >
          {loading ? (
            <>
              <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
              Verificando...
            </>
          ) : (
            <>
              <CheckCircleIcon className="mr-2 h-4 w-4" />
              Verificar Código
            </>
          )}
        </Button>

        {/* Resend Section */}
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Não recebeu o código?
          </p>
          
          {canResend ? (
            <Button
              variant="ghost"
              onClick={handleResend}
              disabled={resending}
              className="text-primary hover:text-primary/80"
            >
              {resending ? (
                <>
                  <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
                  Reenviando...
                </>
              ) : (
                <>
                  <RefreshIcon className="mr-2 h-4 w-4" />
                  Reenviar código
                </>
              )}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground tabular-nums">
              Aguarde <span className="font-semibold text-foreground">{countdown}s</span> para reenviar
            </p>
          )}
        </div>

        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={onBack}
          className="w-full text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Voltar para login
        </Button>

        {/* Security Note */}
        <div className="flex items-center justify-center gap-2 pt-2 border-t border-border/30">
          <ShieldIcon className="h-4 w-4 text-primary/60" />
          <span className="text-xs text-muted-foreground">
            Código válido por 10 minutos
          </span>
        </div>
      </CardContent>
    </Card>
  );
};
