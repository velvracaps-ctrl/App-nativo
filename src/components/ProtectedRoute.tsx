import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ReactNode, useEffect, useState } from 'react';

export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const [forceRender, setForceRender] = useState(false);
  
  // Safety timeout - force render after 1.5 seconds even if still loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        setForceRender(true);
      }
    }, 1500);
    
    return () => clearTimeout(timeout);
  }, [loading]);
  
  // Show loading only if still loading AND haven't timed out
  if (loading && !forceRender) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
};
