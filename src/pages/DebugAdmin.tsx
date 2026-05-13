import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircleIcon, XCircleIcon, LoaderIcon, RefreshIcon, LoginIcon } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const DebugAdmin = () => {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [loginData, setLoginData] = useState({ email: 'wankenobbyss@hotmail.com', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);

  const checkAdmin = async () => {
    setLoading(true);
    const info: any = {
      user: user ? { id: user.id, email: user.email } : null,
      timestamp: new Date().toISOString(),
    };

    if (!user) {
      info.error = "Usuário não está logado";
      setDebugInfo(info);
      setLoading(false);
      return;
    }

    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('*')
      .eq('user_id', user.id);

    info.rolesQuery = {
      data: roles,
      error: rolesError?.message || null,
    };

    const { data: hasAdmin, error: rpcError } = await supabase
      .rpc('has_role', { 
        _user_id: user.id, 
        _role: 'admin' 
      });

    info.rpcQuery = {
      hasAdmin,
      error: rpcError?.message || null,
    };

    info.hasAdminAccess = hasAdmin || roles?.some(r => r.role === 'admin');

    setDebugInfo(info);
    setLoading(false);
  };

  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    
    try {
      const { error } = await signIn(loginData.email, loginData.password);
      
      if (error) {
        toast({
          title: 'Erro no login',
          description: error.message,
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Login realizado!',
          description: 'Aguarde a verificação de permissões...'
        });
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (error: any) {
      toast({
        title: 'Erro inesperado',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoginLoading(false);
    }
  };

  useEffect(() => {
    if (user !== undefined) {
      checkAdmin();
    }
  }, [user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 flex items-center justify-center">
          <LoaderIcon className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        <Card className="p-6 max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Debug Admin Access</h1>
          
          {!user && (
            <form onSubmit={handleQuickLogin} className="mb-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <LoginIcon className="h-5 w-5" />
                Login Rápido Admin
              </h2>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    placeholder="Digite sua senha"
                    required
                  />
                </div>
                <Button type="submit" disabled={loginLoading} className="w-full">
                  {loginLoading ? (
                    <>
                      <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    <>
                      <LoginIcon className="h-4 w-4 mr-2" />
                      Fazer Login
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
          
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h2 className="font-semibold mb-2">Informações do Usuário</h2>
              {debugInfo.user ? (
                <>
                  <p className="text-sm"><strong>ID:</strong> {debugInfo.user.id}</p>
                  <p className="text-sm"><strong>Email:</strong> {debugInfo.user.email}</p>
                </>
              ) : (
                <p className="text-sm text-destructive">❌ Não logado</p>
              )}
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <h2 className="font-semibold mb-2">Query Direta (user_roles)</h2>
              {debugInfo.rolesQuery?.error ? (
                <p className="text-sm text-destructive">❌ Erro: {debugInfo.rolesQuery.error}</p>
              ) : (
                <>
                  <p className="text-sm"><strong>Roles encontradas:</strong></p>
                  <pre className="text-xs bg-background p-2 rounded mt-2 overflow-x-auto">
                    {JSON.stringify(debugInfo.rolesQuery?.data, null, 2)}
                  </pre>
                </>
              )}
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <h2 className="font-semibold mb-2">Função RPC (has_role)</h2>
              {debugInfo.rpcQuery?.error ? (
                <p className="text-sm text-destructive">❌ Erro: {debugInfo.rpcQuery.error}</p>
              ) : (
                <p className="text-sm">
                  <strong>É Admin:</strong> {debugInfo.rpcQuery?.hasAdmin ? '✅ SIM' : '❌ NÃO'}
                </p>
              )}
            </div>

            <div className={`p-4 rounded-lg ${debugInfo.hasAdminAccess ? 'bg-primary/10' : 'bg-destructive/10'}`}>
              <div className="flex items-center gap-2 mb-2">
                {debugInfo.hasAdminAccess ? (
                  <>
                    <CheckCircleIcon className="h-5 w-5 text-primary" />
                    <h2 className="font-semibold text-primary">Acesso Admin: PERMITIDO</h2>
                  </>
                ) : (
                  <>
                    <XCircleIcon className="h-5 w-5 text-destructive" />
                    <h2 className="font-semibold text-destructive">Acesso Admin: NEGADO</h2>
                  </>
                )}
              </div>
              {debugInfo.hasAdminAccess && (
                <Button 
                  onClick={() => navigate('/admin')} 
                  className="mt-4 w-full"
                  variant="default"
                >
                  Ir para Admin Dashboard
                </Button>
              )}
            </div>

            <Button 
              onClick={checkAdmin} 
              variant="outline" 
              className="w-full"
            >
              <RefreshIcon className="h-4 w-4 mr-2" />
              Atualizar
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Timestamp: {debugInfo.timestamp}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DebugAdmin;