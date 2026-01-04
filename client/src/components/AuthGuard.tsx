import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Loader2 } from 'lucide-react';
import Login from '@/pages/login';
import Register from '@/pages/register';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const [location] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsAuthenticated(!!data.user);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Ricontrolla l'autenticazione quando cambia la location
  useEffect(() => {
    if (location === '/login' || location === '/register') {
      // Per le pagine di auth, non ricaricare se siamo già in uno stato stabile
      if (isAuthenticated === null && !isLoading) {
        checkAuth();
      }
    } else if (location !== '/login' && location !== '/register' && isAuthenticated === false) {
      // Se navighiamo verso una pagina protetta ma non siamo autenticati,
      // ricontrolla l'autenticazione (per gestire il caso del login appena effettuato)
      setIsLoading(true);
      setTimeout(checkAuth, 100);
    }
  }, [location]);

  // Mostra loading mentre verifica l'autenticazione
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Caricamento...</p>
        </div>
      </div>
    );
  }

  // Se non è autenticato, mostra le pagine di auth
  if (!isAuthenticated) {
    if (location === '/register') {
      return <Register />;
    }
    return <Login />;
  }

  // Se è autenticato, mostra l'app
  return <>{children}</>;
}