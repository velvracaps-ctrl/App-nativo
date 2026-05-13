import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { z } from 'zod';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon, UsersIcon, LoaderIcon, ArrowRightIcon } from '@/components/icons';
import { supabase } from '@/integrations/supabase/client';
import { OTPVerification } from '@/components/OTPVerification';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from '@/components/LanguageSelector';
import { isLeakedOrWeakPasswordError } from '@/utils/authErrors';
import tipsterMaxLogo from '@/assets/tipstermax-logo.png';
import { signInWithApple } from '@/lib/appleSignIn';
import { isIOS, isNative } from '@/lib/platform';
import { 
  PredictiveModelsIcon, 
  RealTimeSignalsIcon, 
  VerifiedTransparencyIcon 
} from '@/components/icons/ProprietaryIcons';

const Auth = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signUp, signIn } = useAuth();
  const { toast } = useToast();
  
  const signUpSchema = z.object({
    fullName: z.string().min(2, t('validation.nameMinLength')).max(100),
    email: z.string().email(t('validation.invalidEmail')).max(255),
    password: z.string().min(6, t('validation.passwordMinLength')).max(100)
  });

  const signInSchema = z.object({
    email: z.string().email(t('validation.invalidEmail')),
    password: z.string().min(1, t('validation.passwordRequired'))
  });

  const [signUpData, setSignUpData] = useState({ fullName: '', email: '', password: '' });
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  useEffect(() => {
    if (user) {
      setLoading(false);
      toast({
        title: `✅ ${t('toast.loginSuccess')}`,
        description: t('toast.welcomeBack')
      });
      navigate('/');
    }
  }, [user, navigate, toast, t]);

  const validateField = (field: string, value: string, isSignUp: boolean) => {
    try {
      if (field === 'email') {
        z.string().email().parse(value);
        setFieldErrors(prev => ({ ...prev, [isSignUp ? 'signUpEmail' : 'signInEmail']: '' }));
      } else if (field === 'password') {
        if (isSignUp) {
          z.string().min(6).parse(value);
        }
        setFieldErrors(prev => ({ ...prev, [isSignUp ? 'signUpPassword' : 'signInPassword']: '' }));
      } else if (field === 'fullName' && isSignUp) {
        z.string().min(2).parse(value);
        setFieldErrors(prev => ({ ...prev, signUpFullName: '' }));
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setFieldErrors(prev => ({ 
          ...prev, 
          [isSignUp ? `signUp${field.charAt(0).toUpperCase() + field.slice(1)}` : `signIn${field.charAt(0).toUpperCase() + field.slice(1)}`]: err.errors[0].message 
        }));
      }
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});

    try {
      const validated = signUpSchema.parse(signUpData);
      const { error } = await signUp(validated.email, validated.password, validated.fullName);

      if (error) {
        if (error.message.includes('already registered')) {
          toast({
            title: `❌ ${t('toast.error')}`,
            description: t('toast.emailAlreadyRegistered'),
            variant: 'destructive'
          });
        } else if (isLeakedOrWeakPasswordError(error)) {
          setFieldErrors(prev => ({
            ...prev,
            signUpPassword: t('toast.leakedPasswordDesc')
          }));
          toast({
            title: `🛡️ ${t('toast.leakedPasswordTitle')}`,
            description: t('toast.leakedPasswordDesc'),
            variant: 'destructive'
          });
        } else {
          toast({
            title: `❌ ${t('toast.signupError')}`,
            description: error.message,
            variant: 'destructive'
          });
        }
      } else {
        setPendingEmail(validated.email);
        setShowOTPVerification(true);
        toast({
          title: `📧 ${t('auth.verifyEmail')}`,
          description: t('auth.verifyEmailDesc')
        });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errorMap: Record<string, string> = {};
        err.errors.forEach(error => {
          if (error.path[0]) {
            errorMap[`signUp${error.path[0].toString().charAt(0).toUpperCase() + error.path[0].toString().slice(1)}`] = error.message;
          }
        });
        setFieldErrors(errorMap);
        toast({
          title: `❌ ${t('toast.validationError')}`,
          description: err.errors[0].message,
          variant: 'destructive'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});

    try {
      const validated = signInSchema.parse(signInData);
      
      const attemptLogin = async (retries = 3): Promise<boolean> => {
        try {
          const { error } = await signIn(validated.email, validated.password);
          
          if (error) {
            const isTimeout = error.message?.includes('timeout') || 
                             error.message?.includes('504') ||
                             error.message?.includes('500') ||
                             error.message?.includes('fetch') ||
                             error.message?.includes('network');
            
            if (isTimeout && retries > 0) {
              toast({
                title: `⏳ ${t('toast.slowServer')}`,
                description: `${t('toast.tryingAgain')} (${retries} ${t('toast.attemptsRemaining')})`,
              });
              await new Promise(r => setTimeout(r, 2000));
              return attemptLogin(retries - 1);
            }
            
            toast({
              title: `❌ ${t('toast.loginError')}`,
              description: isTimeout 
                ? t('toast.serverUnavailable')
                : (error.message || t('toast.invalidCredentials')),
              variant: 'destructive'
            });
            return false;
          }
          return true;
        } catch (networkError) {
          if (retries > 0) {
            await new Promise(r => setTimeout(r, 2000));
            return attemptLogin(retries - 1);
          }
          throw networkError;
        }
      };
      
      const success = await attemptLogin();
      if (!success) {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
      if (err instanceof z.ZodError) {
        const errorMap: Record<string, string> = {};
        err.errors.forEach(error => {
          if (error.path[0]) {
            errorMap[`signIn${error.path[0].toString().charAt(0).toUpperCase() + error.path[0].toString().slice(1)}`] = error.message;
          }
        });
        setFieldErrors(errorMap);
        toast({
          title: `❌ ${t('toast.validationError')}`,
          description: err.errors[0].message,
          variant: 'destructive'
        });
      } else {
        toast({
          title: `❌ ${t('toast.connectionError')}`,
          description: t('toast.checkInternet'),
          variant: 'destructive'
        });
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`
        }
      });

      if (error) {
        toast({
          title: `❌ ${t('toast.loginError')}`,
          description: t('toast.googleLoginError'),
          variant: 'destructive'
        });
      }
    } catch (err) {
      toast({
        title: `❌ ${t('toast.unexpectedError')}`,
        description: t('toast.tryAgainError'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setLoading(true);
    try {
      const res = await signInWithApple();
      if (res.ok === false && res.error !== 'cancelled') {
        toast({
          title: `❌ ${t('toast.loginError')}`,
          description: res.error,
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // OTP Verification Screen
  if (showOTPVerification) {
    return (
    <div
      className="min-h-screen min-h-[100dvh] bg-[#0A0A0B] flex items-center justify-center w-full max-w-full overflow-x-hidden px-4"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 1rem)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 1rem)',
      }}
    >
        <div className="w-full max-w-md">
          <OTPVerification
            email={pendingEmail}
            onVerified={() => {
              toast({
                title: `✅ ${t('auth.accountVerified')}`,
                description: t('auth.welcomeToApp')
              });
              navigate('/');
            }}
            onBack={() => {
              setShowOTPVerification(false);
              setPendingEmail('');
              setSignUpData({ fullName: '', email: '', password: '' });
            }}
          />
        </div>
      </div>
    );
  }

  const benefits = [
    {
      Icon: PredictiveModelsIcon,
      title: t('auth.advancedAI'),
      description: t('auth.advancedAIDesc')
    },
    {
      Icon: RealTimeSignalsIcon,
      title: t('auth.realtimePredictions'),
      description: t('auth.realtimePredictionsDesc')
    },
    {
      Icon: VerifiedTransparencyIcon,
      title: t('auth.transparentData'),
      description: t('auth.transparentDataDesc')
    }
  ];

  return (
    <div
      className="min-h-screen min-h-[100dvh] bg-[#0A0A0B] w-full max-w-full overflow-x-hidden"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Language selector floating */}
      <div
        className="absolute right-4 z-50"
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}
      >
        <LanguageSelector />
      </div>
      
      <main className="container mx-auto px-4 py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-6xl mx-auto">
          
          {/* Left Side - Hero & Benefits */}
          <div className="space-y-12 lg:space-y-16">
            
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <img
                src={tipsterMaxLogo}
                alt="TipsterMax"
                className="w-9 h-9 rounded-lg object-cover"
              />
              <span className="text-base font-medium text-white/90 tracking-tight">TipsterMax</span>
            </div>

            {/* Hero Section */}
            <div className="space-y-5">
              <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-semibold text-white leading-[1.1] tracking-tight">
                {t('auth.smartBetsStart')}
                <br />
                <span className="text-white/40">{t('auth.here')}</span>
              </h1>
              
              <p className="text-base md:text-lg text-white/50 max-w-md leading-relaxed font-normal">
                {t('auth.heroDescription')}
              </p>
            </div>

            {/* Benefits Cards */}
            <div className="space-y-3">
              {benefits.map((benefit, idx) => (
                <div
                  key={idx}
                  className="group flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/8 border border-emerald-500/10 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/12 transition-colors">
                    <benefit.Icon className="text-emerald-500/80" size={22} strokeWidth={1.5} />
                  </div>
                  
                  <div className="space-y-1 pt-0.5">
                    <h3 className="text-[15px] font-medium text-white/90 tracking-tight">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-white/40 leading-relaxed font-normal">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Trust Indicator */}
            <div className="flex items-center gap-3 pt-4">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-white/10 to-white/5 border-2 border-[#0A0A0B] flex items-center justify-center"
                  >
                    <span className="text-xs font-medium text-white/60">
                      {['LP', 'MR', 'CS', 'AF'][i]}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-white/40">
                <span className="text-white/70 font-medium">15.000+</span> {t('auth.users')}
              </p>
            </div>
          </div>

          {/* Right Side - Auth Form */}
          <div className="lg:pl-8">
            <Card className="bg-white/[0.02] border-white/[0.06] shadow-none backdrop-blur-none">
              <CardHeader className="text-center pb-6 pt-8">
                <CardTitle className="text-xl font-semibold text-white tracking-tight">
                  {t('auth.welcome')}
                </CardTitle>
                <CardDescription className="text-sm text-white/40 font-normal">
                  {t('auth.createAccountOrLogin')}
                </CardDescription>
              </CardHeader>

              <CardContent className="pb-8 px-6">
                <Tabs defaultValue="signin" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6 p-1 bg-white/[0.03] border border-white/[0.06] h-11 rounded-xl">
                    <TabsTrigger 
                      value="signin" 
                      className="text-sm font-medium text-white/50 data-[state=active]:text-white data-[state=active]:bg-white/[0.08] rounded-lg transition-all"
                    >
                      {t('auth.login')}
                    </TabsTrigger>
                    <TabsTrigger 
                      value="signup" 
                      className="text-sm font-medium text-white/50 data-[state=active]:text-white data-[state=active]:bg-white/[0.08] rounded-lg transition-all"
                    >
                      {t('auth.signup')}
                    </TabsTrigger>
                  </TabsList>

                  {/* Sign In Tab */}
                  <TabsContent value="signin" className="space-y-4 mt-0">
                    <form onSubmit={handleSignIn} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signin-email" className="text-sm font-medium text-white/70">
                          {t('auth.email')}
                        </Label>
                        <div className="relative">
                          <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                          <Input
                            id="signin-email"
                            type="email"
                            placeholder={t('auth.yourEmail')}
                            className={`pl-10 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/30 focus:border-emerald-500/50 focus:ring-emerald-500/20 rounded-xl ${fieldErrors.signInEmail ? 'border-red-500/50' : ''}`}
                            value={signInData.email}
                            onChange={(e) => {
                              setSignInData({ ...signInData, email: e.target.value });
                              validateField('email', e.target.value, false);
                            }}
                            autoComplete="email"
                            required
                          />
                        </div>
                        {fieldErrors.signInEmail && (
                          <p className="text-xs text-red-400">{fieldErrors.signInEmail}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="signin-password" className="text-sm font-medium text-white/70">
                            {t('auth.password')}
                          </Label>
                          <Link to="/forgot-password" className="text-xs text-emerald-500/80 hover:text-emerald-500 font-medium transition-colors">
                            {t('auth.forgotPassword')}
                          </Link>
                        </div>
                        <div className="relative">
                          <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                          <Input
                            id="signin-password"
                            type={showSignInPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            className={`pl-10 pr-10 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/30 focus:border-emerald-500/50 focus:ring-emerald-500/20 rounded-xl ${fieldErrors.signInPassword ? 'border-red-500/50' : ''}`}
                            value={signInData.password}
                            onChange={(e) => {
                              setSignInData({ ...signInData, password: e.target.value });
                              validateField('password', e.target.value, false);
                            }}
                            autoComplete="current-password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignInPassword(!showSignInPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors"
                          >
                            {showSignInPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                          </button>
                        </div>
                        {fieldErrors.signInPassword && (
                          <p className="text-xs text-red-400">{fieldErrors.signInPassword}</p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all"
                      >
                        {loading ? (
                          <LoaderIcon className="h-5 w-5 animate-spin" />
                        ) : (
                          <>
                            {t('auth.login')}
                            <ArrowRightIcon className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </form>

                    {/* Social Login */}
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/[0.06]" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-[#0A0A0B] px-3 text-white/40">{t('auth.orContinueWith')}</span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                      className="w-full h-12 bg-white/[0.03] border-white/[0.08] text-white hover:bg-white/[0.06] rounded-xl"
                    >
                      <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </Button>

                    {(isIOS || isNative) && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAppleSignIn}
                        disabled={loading}
                        className="w-full h-12 mt-3 bg-white text-black hover:bg-white/90 border-white/20 rounded-xl"
                      >
                        <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M16.365 1.43c0 1.14-.42 2.22-1.26 3.06-.93.93-2.16 1.62-3.36 1.5-.18-1.14.42-2.34 1.2-3.12.84-.93 2.22-1.62 3.42-1.44zM20.97 17.46c-.6 1.32-.84 1.92-1.62 3.06-1.08 1.62-2.58 3.66-4.44 3.66-1.68.018-2.1-1.08-4.38-1.062-2.28.018-2.76 1.08-4.44 1.062-1.86 0-3.3-1.86-4.38-3.48C-1.41 16.62-1.74 11.34.66 8.46c1.68-2.04 4.32-3.24 6.78-3.24 2.52 0 4.08 1.38 6.18 1.38 2.04 0 3.3-1.38 6.18-1.38 2.16.018 4.5 1.2 6.18 3.24-5.34 2.94-4.5 10.62.99 9z"/>
                        </svg>
                        Apple
                      </Button>
                    )}
                  </TabsContent>

                  {/* Sign Up Tab */}
                  <TabsContent value="signup" className="space-y-4 mt-0">
                    <form onSubmit={handleSignUp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name" className="text-sm font-medium text-white/70">
                          {t('auth.fullName')}
                        </Label>
                        <div className="relative">
                          <UsersIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                          <Input
                            id="signup-name"
                            type="text"
                            placeholder={t('auth.yourName')}
                            className={`pl-10 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/30 focus:border-emerald-500/50 focus:ring-emerald-500/20 rounded-xl ${fieldErrors.signUpFullName ? 'border-red-500/50' : ''}`}
                            value={signUpData.fullName}
                            onChange={(e) => {
                              setSignUpData({ ...signUpData, fullName: e.target.value });
                              validateField('fullName', e.target.value, true);
                            }}
                            autoComplete="name"
                            required
                          />
                        </div>
                        {fieldErrors.signUpFullName && (
                          <p className="text-xs text-red-400">{fieldErrors.signUpFullName}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-email" className="text-sm font-medium text-white/70">
                          {t('auth.email')}
                        </Label>
                        <div className="relative">
                          <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                          <Input
                            id="signup-email"
                            type="email"
                            placeholder={t('auth.yourEmail')}
                            className={`pl-10 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/30 focus:border-emerald-500/50 focus:ring-emerald-500/20 rounded-xl ${fieldErrors.signUpEmail ? 'border-red-500/50' : ''}`}
                            value={signUpData.email}
                            onChange={(e) => {
                              setSignUpData({ ...signUpData, email: e.target.value });
                              validateField('email', e.target.value, true);
                            }}
                            autoComplete="email"
                            required
                          />
                        </div>
                        {fieldErrors.signUpEmail && (
                          <p className="text-xs text-red-400">{fieldErrors.signUpEmail}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-password" className="text-sm font-medium text-white/70">
                          {t('auth.password')}
                        </Label>
                        <div className="relative">
                          <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                          <Input
                            id="signup-password"
                            type={showSignUpPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            className={`pl-10 pr-10 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/30 focus:border-emerald-500/50 focus:ring-emerald-500/20 rounded-xl ${fieldErrors.signUpPassword ? 'border-red-500/50' : ''}`}
                            value={signUpData.password}
                            onChange={(e) => {
                              setSignUpData({ ...signUpData, password: e.target.value });
                              validateField('password', e.target.value, true);
                            }}
                            autoComplete="new-password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors"
                          >
                            {showSignUpPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                          </button>
                        </div>
                        {fieldErrors.signUpPassword && (
                          <p className="text-xs text-red-400">{fieldErrors.signUpPassword}</p>
                        )}
                        <p className="text-xs text-white/40">{t('auth.minCharacters')}</p>
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all"
                      >
                        {loading ? (
                          <LoaderIcon className="h-5 w-5 animate-spin" />
                        ) : (
                          <>
                            {t('auth.signup')}
                            <ArrowRightIcon className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </form>

                    <p className="text-xs text-white/40 text-center mt-4">
                      {t('auth.termsAgreement')}{' '}
                      <Link to="/terms" className="text-emerald-500/80 hover:text-emerald-500">
                        {t('auth.termsOfUse')}
                      </Link>{' '}
                      {t('auth.and')}{' '}
                      <Link to="/privacy" className="text-emerald-500/80 hover:text-emerald-500">
                        {t('auth.privacyPolicy')}
                      </Link>
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
