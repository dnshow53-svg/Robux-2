import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, googleProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import type { UserProfile } from '../types/store';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUserVerification: () => Promise<boolean>;
  changeUserPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateUserProfile: (updates: { displayName: string; robloxUsername: string; phone: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncUserDocument = useCallback(async (firebaseUser: User) => {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const isBootstrap =
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() &&
      firebaseUser.emailVerified;

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Player',
          robloxUsername: '',
          phone: '',
          role: isBootstrap ? 'admin' : 'customer',
          isBlocked: false,
          emailVerified: firebaseUser.emailVerified,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile({ ...newProfile, createdAt: new Date(), updatedAt: new Date() });
      } else {
        const data = snap.data() as UserProfile;
        if (data.emailVerified !== firebaseUser.emailVerified) {
          await updateDoc(userRef, {
            emailVerified: firebaseUser.emailVerified,
            updatedAt: serverTimestamp(),
          });
          setProfile({ ...data, emailVerified: firebaseUser.emailVerified });
        } else {
          setProfile(data);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await syncUserDocument(firebaseUser);
        } catch (err) {
          console.error('Failed syncing user document:', err);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [syncUserDocument]);

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    await syncUserDocument(result.user);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    await syncUserDocument(result.user);
  };

  const registerWithEmail = async (displayName: string, email: string, password: string) => {
    const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(result.user, { displayName: displayName.trim() });
    await sendEmailVerification(result.user);
    await syncUserDocument(result.user);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const sendResetEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshUserVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const updatedUser = auth.currentUser;
    setUser({ ...updatedUser } as User);
    if (updatedUser.emailVerified) {
      await syncUserDocument(updatedUser);
    }
    return updatedUser.emailVerified;
  };

  const changeUserPassword = async (currentPassword: string, newPassword: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No email-authenticated user found.');
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
  };

  const updateUserProfile = async (updates: {
    displayName: string;
    robloxUsername: string;
    phone: string;
  }) => {
    if (!auth.currentUser) throw new Error('Sign in required.');
    const userRef = doc(db, 'users', auth.currentUser.uid);
    try {
      await updateProfile(auth.currentUser, { displayName: updates.displayName.trim() });
      await updateDoc(userRef, {
        displayName: updates.displayName.trim().slice(0, 80),
        robloxUsername: updates.robloxUsername.trim().slice(0, 40),
        phone: updates.phone.trim().slice(0, 24),
        emailVerified: auth.currentUser.emailVerified,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName.trim(),
              robloxUsername: updates.robloxUsername.trim(),
              phone: updates.phone.trim(),
            }
          : prev
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    }
  };

  const isBootstrapAdmin = Boolean(
    user?.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && user?.emailVerified
  );
  const isAdmin = Boolean(
    isBootstrapAdmin || (user?.emailVerified && profile?.role === 'admin' && !profile?.isBlocked)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        isBootstrapAdmin,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        logout,
        sendResetEmail,
        resendVerificationEmail,
        refreshUserVerification,
        changeUserPassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
