import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { MailIcon, ArrowLeftIcon, LoaderIcon } from '@/components/icons';
import { z } from 'zod';

const emailSchema = z.object({
  email: z.string().email('Email inválido')
});

const ForgotPassword = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [fieldError, setFieldError] = useState('');

  const validateEmail = (value: string) => {
    try {
      emailSchema.parse({ email: value });
      setFieldError('');
    } catch (err) {
      if (err instanceof z.ZodError) {
        setFieldError(err.errors[0].message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldError('');

    try {
      const validated = emailSchema.parse({ email });
      
      const { error } = await supabase.auth.resetPasswordForEmail(validated.email, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) {
        toast({
          title: '❌ Erro',
          description: 'Não foi possível enviar o email. Tente novamente.',
          variant: 'destructive'
        });
      } else {
        setEmailSent(true);
        toast({
          title: '✅ Email enviado!',
          description: 'Verifique sua caixa de entrada para redefinir sua senha.'
        });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setFieldError(err.errors[0].message);
        toast({
          title: '❌ Erro de validação',
          description: err.errors[0].message,
          variant: 'destructive'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-gradient-to-b from-background to-background/95 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary/20 shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Esqueceu sua senha?
          </CardTitle>
          <CardDescription>
            {emailSent 
              ? 'Enviamos um link de recuperação para seu email'
              : 'Digite seu email para receber instruções de recuperação'
            }
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!emailSent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    className={`pl-10 ${fieldError ? 'border-destructive' : email && !fieldError ? 'border-green-500' : ''}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      validateEmail(e.target.value);
                    }}
                    autoComplete="email"
                    required
                  />
                </div>
                {fieldError && (
                  <p className="text-xs text-destructive">{fieldError}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading || !!fieldError}
              >
                {loading ? (
                  <>
                    <LoaderIcon className="mr-2 animate-spin" size={16} />
                    Enviando...
                  </>
                ) : 'Enviar link de recuperação'}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <MailIcon className="text-green-500" size={32} />
              </div>
              <p className="text-sm text-muted-foreground">
                Se existe uma conta com este email, você receberá um link para redefinir sua senha.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/auth" className="inline-flex items-center text-sm text-primary hover:underline">
              <ArrowLeftIcon className="mr-2" size={16} />
              Voltar para o login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
