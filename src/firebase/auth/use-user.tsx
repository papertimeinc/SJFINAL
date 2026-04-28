'use client';

import { useEffect, useState } from 'react';
import { User, onAuthStateChanged, Auth } from 'firebase/auth';

/**
 * Hook to manage and provide the current Firebase user.
 * @param auth The Firebase Auth instance.
 * @returns An object containing the current user and the loading status.
 */
export function useUser(auth: Auth) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
