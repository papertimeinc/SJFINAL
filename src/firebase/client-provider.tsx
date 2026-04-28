'use client';

import React, { ReactNode } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';

/**
 * FirebaseClientProvider handles the client-side initialization of Firebase.
 * It ensures that valid instances of app, db, and auth are provided to the 
 * application context, regardless of whether they were available during SSR.
 */
export function FirebaseClientProvider({ 
  children 
}: { 
  children: ReactNode;
  // Ignore props passed from server components as we initialize locally
  firebaseApp?: any; 
  firestore?: any; 
  auth?: any;
}) {
  const { app, db, auth } = initializeFirebase();

  return (
    <FirebaseProvider app={app} db={db} auth={auth}>
      {children}
    </FirebaseProvider>
  );
}
