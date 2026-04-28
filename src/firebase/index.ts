import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

let firebaseApp: FirebaseApp | undefined;
let firestore: Firestore | undefined;
let auth: Auth | undefined;

export function initializeFirebase(): { app: FirebaseApp; db: Firestore; auth: Auth } {
  if (typeof window !== 'undefined') {
    if (!firebaseApp) {
      const apps = getApps();
      firebaseApp = apps.length > 0 ? apps[0] : initializeApp(firebaseConfig);
      firestore = getFirestore(firebaseApp);
      auth = getAuth(firebaseApp);
    }
    return { app: firebaseApp!, db: firestore!, auth: auth! };
  }
  
  return { 
    app: null as any, 
    db: null as any, 
    auth: null as any 
  };
}

export * from './provider';
export * from './client-provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './firestore/use-memo-firebase';
