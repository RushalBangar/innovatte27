import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    !String(firebaseConfig.apiKey).includes('your-firebase')
);

let authInstance = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  googleProvider = new GoogleAuthProvider();
}

export async function signInWithGoogle() {
  if (!authInstance || !googleProvider) {
    throw new Error('Firebase Web Auth is not configured in .env yet.');
  }
  const result = await signInWithPopup(authInstance, googleProvider);
  const idToken = await result.user.getIdToken();
  return {
    user: {
      uid: result.user.uid,
      name: result.user.displayName || result.user.email?.split('@')[0] || 'Citizen',
      email: result.user.email || '',
      photoURL: result.user.photoURL || null,
      provider: 'Firebase OAuth',
    },
    idToken,
  };
}

export async function getCurrentIdToken() {
  if (!authInstance || !authInstance.currentUser) return null;
  try {
    return await authInstance.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function signOutFirebase() {
  if (authInstance) {
    await firebaseSignOut(authInstance);
  }
}
