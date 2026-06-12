import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../config/firebase';

export async function registerUser(email: string, password: string): Promise<User> {
  if (!isFirebaseConfigured()) throw new Error('Firebase not configured');
  const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function loginUser(email: string, password: string): Promise<User> {
  if (!isFirebaseConfigured()) throw new Error('Firebase not configured');
  const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  if (!isFirebaseConfigured()) throw new Error('Firebase not configured');
  await sendPasswordResetEmail(getFirebaseAuth(), email);
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  await signOut(getFirebaseAuth());
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
