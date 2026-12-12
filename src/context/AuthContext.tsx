import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  age: string;
  city: string;
  updatedAt?: any;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    initialData: { name: string; age: string; city: string }
  ) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  saveProfile: (data: { name: string; age: string; city: string }) => Promise<void>;
  deleteAccountWithPassword: (currentPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUserProfile = async (currentUser: User) => {
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const snapshot = await getDoc(userDocRef);
      if (snapshot.exists()) {
        const data = snapshot.data();
        setProfile({
          uid: currentUser.uid,
          email: currentUser.email ?? '',
          name: data.name ?? '',
          age: data.age ? String(data.age) : '',
          city: data.city ?? '',
          updatedAt: data.updatedAt,
        });
      } else {
        setProfile({
          uid: currentUser.uid,
          email: currentUser.email ?? '',
          name: '',
          age: '',
          city: '',
        });
      }
    } catch (error) {
      console.error('Помилка завантаження профілю:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchUserProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await fetchUserProfile(credential.user);
  };

  const register = async (
    email: string,
    password: string,
    initialData: { name: string; age: string; city: string }
  ) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const uid = credential.user.uid;

    const userDocRef = doc(db, 'users', uid);
    const newProfile: UserProfile = {
      uid,
      email: credential.user.email ?? email.trim(),
      name: initialData.name.trim(),
      age: initialData.age.trim(),
      city: initialData.city.trim(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userDocRef, newProfile);
    setProfile(newProfile);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const saveProfile = async (data: { name: string; age: string; city: string }) => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Користувач не авторизований');

    const userDocRef = doc(db, 'users', currentUser.uid);
    const snapshot = await getDoc(userDocRef);

    const payload = {
      uid: currentUser.uid,
      email: currentUser.email ?? '',
      name: data.name.trim(),
      age: data.age.trim(),
      city: data.city.trim(),
      updatedAt: serverTimestamp(),
    };

    if (snapshot.exists()) {
      await updateDoc(userDocRef, payload);
    } else {
      await setDoc(userDocRef, payload);
    }

    setProfile((prev) => ({
      uid: currentUser.uid,
      email: currentUser.email ?? prev?.email ?? '',
      name: payload.name,
      age: payload.age,
      city: payload.city,
    }));
  };

  const deleteAccountWithPassword = async (currentPassword: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('Активна сесія користувача відсутня');
    }
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);

    const userDocRef = doc(db, 'users', currentUser.uid);
    await deleteDoc(userDocRef);

    await deleteUser(currentUser);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        resetPassword,
        saveProfile,
        deleteAccountWithPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};