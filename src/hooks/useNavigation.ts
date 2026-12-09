import { useState, useEffect, useCallback } from 'react';

export type AdminTab = 'dashboard' | 'settings' | 'coupons' | 'notifications' | 'policy' | 'terms' | string;

/**
 * Gerencia a aba/rota ativa da aplicação e mantém sincronia básica com `window.location.pathname`.
 */
export function useNavigation(initialTab: AdminTab = 'dashboard') {
  const [abaAdminAtiva, setAbaAdminAtiva] = useState<AdminTab>(initialTab);

  useEffect(() => {
    const syncFromPath = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/policy') {
        setAbaAdminAtiva('policy');
      } else if (path === '/terms') {
        setAbaAdminAtiva('terms');
      }
    };

    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  const navigateTo = useCallback((tab: AdminTab) => {
    setAbaAdminAtiva(tab);
  }, []);

  return {
    abaAdminAtiva,
    setAbaAdminAtiva: navigateTo,
  };
}
