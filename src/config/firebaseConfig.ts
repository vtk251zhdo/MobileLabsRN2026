import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCgWc-D1QeNehxd5OqxT1GEB_4p2PQdDa8',
  authDomain: 'mobile-labs-rn-2026.firebaseapp.com',
  projectId: 'mobile-labs-rn-2026',
  storageBucket: 'mobile-labs-rn-2026.firebasestorage.app',
  messagingSenderId: '609076008476',
  appId: '1:609076008476:web:d59b33e012abc6b8deb1d9',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);