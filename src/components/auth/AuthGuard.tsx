
"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser, currentStaff } = useAppContext();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorizing, setIsAuthorizing] = useState(true);

  useEffect(() => {
    // If we are on the login page, we don't need to guard
    if (pathname === '/login') {
      setIsAuthorizing(false);
      return;
    }

    // Give Firebase a small window to hydrate the user state
    const timer = setTimeout(() => {
      if (!currentUser) {
        router.push('/login');
      } else {
        setIsAuthorizing(false);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [currentUser, pathname, router]);

  // Handle the "Ready" state
  if (pathname !== '/login' && (isAuthorizing || !currentUser)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">
            Establishing Secure Shop Session...
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
