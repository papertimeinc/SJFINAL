
"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser, currentStaff } = useAppContext();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/login') return;

    if (!currentUser) {
      router.push('/login');
    }
  }, [currentUser, pathname, router]);

  if (!currentUser && pathname !== '/login') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">
          Establishing Secure Session...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
