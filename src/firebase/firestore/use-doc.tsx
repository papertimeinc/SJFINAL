'use client';

import { useEffect, useState } from 'react';
import { 
  onSnapshot, 
  DocumentReference, 
  DocumentData, 
  DocumentSnapshot,
  FirestoreError 
} from 'firebase/firestore';

/**
 * Hook to listen to a Firestore document in real-time.
 * @param docRef The Firestore document reference.
 * @returns An object containing the document data, loading status, and any errors.
 */
export function useDoc<T = DocumentData>(docRef: DocumentReference<T> | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!docRef) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot: DocumentSnapshot<T>) => {
        setData(snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null);
        setLoading(false);
      },
      (err: FirestoreError) => {
        console.error('Error listening to document:', err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [docRef]);

  return { data, loading, error };
}
