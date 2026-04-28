
'use client';

import { useMemo, useRef } from 'react';

/**
 * A specialized useMemo hook for Firestore references and queries.
 * Ensures the reference is only recreated when its actual dependencies change.
 */
export function useMemoFirebase<T>(factory: () => T, deps: any[]): T {
  const ref = useRef<T>(null as any);
  const prevDeps = useRef<any[]>([]);

  const changed = !prevDeps.current || deps.length !== prevDeps.current.length || deps.some((dep, i) => dep !== prevDeps.current[i]);

  if (changed) {
    ref.current = factory();
    prevDeps.current = deps;
  }

  return ref.current;
}
