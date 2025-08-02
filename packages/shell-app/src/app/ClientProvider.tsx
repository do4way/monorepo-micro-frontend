'use client';

import { useEffect } from 'react';
import { useAppStore } from '@monorepo/shared';
import Cookies from 'js-cookie';

export default function ClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Rehydrate the store on client side
    useAppStore.persist.rehydrate();
    
    // After rehydration, check if theme is in sync
    setTimeout(() => {
      const currentTheme = useAppStore.getState().theme;
      const cookieTheme = Cookies.get('theme');
      const htmlTheme = document.documentElement.getAttribute('data-theme');
      
      // If there's a mismatch, trust localStorage (via store) as source of truth
      if (cookieTheme !== currentTheme || htmlTheme !== currentTheme) {
        Cookies.set('theme', currentTheme, { expires: 365, sameSite: 'lax' });
        document.documentElement.setAttribute('data-theme', currentTheme);
      }
    }, 0);
  }, []);

  return <>{children}</>;
}