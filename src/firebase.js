import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

// ค่าเหล่านี้เป็นค่าสาธารณะของ Firebase Web App ไม่ใช่ความลับ
// สิ่งที่ป้องกันข้อมูลจริงคือ Firebase Auth + firestore.rules
const app = initializeApp({
  apiKey: 'AIzaSyD33CS4PGzUEtGZbgtS37cE4JtzMcAh9kw',
  authDomain: 'project-tracker-bf70c.firebaseapp.com',
  projectId: import.meta.env.VITE_USE_EMULATORS ? 'demo-project-tracker' : 'project-tracker-bf70c',
  storageBucket: 'project-tracker-bf70c.firebasestorage.app',
  messagingSenderId: '586991223796',
  appId: '1:586991223796:web:19ab9d75f817aa5d8bafa1',
});

export const auth = getAuth(app);
export const db = getFirestore(app);

// npm run dev:emulator -> ใช้ฐานข้อมูลจำลองในเครื่อง ไม่แตะข้อมูลจริง
if (import.meta.env.VITE_USE_EMULATORS) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
