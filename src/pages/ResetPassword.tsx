import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { LockIcon, EyeIcon, EyeOffIcon, ArrowLeftIcon, LoaderIcon } from '@/components/icons';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { isLeakedOrWeakPasswordError } from '@/utils/authErrors';

const ResetPassword = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string>('');
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);

  const passwordSchema = z
    .string()
    .min(8, t('validation.passwordMinLength', { defaultValue: 'A senha deve ter pelo menos 8 caracteres.' }));

  // Supabase delivers a recovery session via the URL hash. The auth client
  // automatically picks it up — we just need to confirm a session exists.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasRecoverySession(!!session || event === 'PASSWORD_RECOVERY');
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasRecoverySession(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError('');

    try {
      passwordSchema.parse(password);
    } catch (err) {
      if (err instanceof z.ZodError) {
        setFieldError(err.errors[0].message);
        return;
      }
    }

    if (password !== confirmPassword) {
      setFieldError(t('validation.passwordsDoNotMatch', { defaultValue: 'As senhas não coincidem.' }));
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        if (isLeakedOrWeakPasswordError(error)) {
          setFieldError(t('toast.leakedPasswordDesc'));
          toast({
            title: `🛡️ ${t('toast.leakedPasswordTitle')}`,
            description: t('toast.leakedPasswordDesc'),
            variant: 'destructive'
          });
        } else {
          toast({
            title: `❌ ${t('toast.passwordUpdateError')}`,
            description: error.message,
            variant: 'destructive'
          });
        }
        return;
      }

      toast({
        title: `✅ ${t('toast.passwordUpdated')}`,
        description: t('toast.passwordUpdatedDesc')
      });
      // Sign out so the user logs in fresh with the new password.
      await supabase.auth.signOut();
      navigate('/auth', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-gradient-to-b from-background to-background/95 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary/20 shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            {t('auth.resetPasswordTitle', { defaultValue: 'Definir nova senha' })}
          </CardTitle>
          <CardDescription>
            {t('auth.resetPasswordDesc', { defaultValue: 'Escolha uma senha forte e única para sua conta.' })}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {hasRecoverySession === false ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('auth.resetPasswordInvalidLink', {
                  defaultValue: 'Link de recuperação inválido ou expirado. Solicite um novo email.'
                })}
              </p>
              <Link to="/forgot-password" className="inline-flex items-center text-sm text-primary hover:underline">
                {t('auth.requestNewLink', { defaultValue: 'Solicitar novo link' })}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.newPassword', { defaultValue: 'Nova senha' })}</Label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={`pl-10 pr-10 ${fieldError ? 'border-destructive' : ''}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">
                  {t('auth.confirmPassword', { defaultValue: 'Confirmar senha' })}
                </Label>
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={fieldError ? 'border-destructive' : ''}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              {fieldError && (
                <p className="text-xs text-destructive">{fieldError}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading || !password || !confirmPassword}>
                {loading ? (
                  <>
                    <LoaderIcon className="mr-2 animate-spin" size={16} />
                    {t('common.saving', { defaultValue: 'Salvando...' })}
                  </>
                ) : (
                  t('auth.savePassword', { defaultValue: 'Salvar nova senha' })
                )}
              </Button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link to="/auth" className="inline-flex items-center text-sm text-primary hover:underline">
              <ArrowLeftIcon className="mr-2" size={16} />
              {t('auth.backToLogin', { defaultValue: 'Voltar para o login' })}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResetPassword;