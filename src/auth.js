import {
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// จำการล็อกอินไว้จนกว่าจะปิดแท็บ เหมือนเว็บเดิม
export async function login(email, password) {
  await setPersistence(auth, browserSessionPersistence);
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export const logout = () => signOut(auth);

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

// ผู้ใช้ต้องมีเอกสาร members/{uid} ถึงจะเข้าข้อมูลได้ (บังคับจริงใน firestore.rules)
export async function isMember(uid) {
  return (await getDoc(doc(db, 'members', uid))).exists();
}
