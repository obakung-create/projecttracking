import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const DEFAULT_SETTINGS = {
  owners: ['โอ', 'พลอย', 'เคน', 'โบ๊ท'],
  products: ['MSME', 'CB', 'H4C', 'Gold', 'Credit'],
  statuses: [
    { label: 'กำลังเขียน BRD', color: '#3B82F6' },
    { label: 'ส่ง BRD แล้วรอ Dev', color: '#F59E0B' },
    { label: 'กำลัง Dev', color: '#F97316' },
    { label: 'กำลัง UAT', color: '#8B5CF6' },
    { label: 'Golive', color: '#10B981' },
  ],
};

export default function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'settings', 'main'),
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            setSettings({
              owners: data.owners ?? DEFAULT_SETTINGS.owners,
              products: data.products ?? DEFAULT_SETTINGS.products,
              statuses: data.statuses ?? DEFAULT_SETTINGS.statuses,
            });
          } else if (!snapshot.metadata.fromCache) {
            // ยังไม่เคยตั้งค่า: สร้างค่าเริ่มต้นให้
            setDoc(doc(db, 'settings', 'main'), DEFAULT_SETTINGS);
          }
          setLoading(false);
        },
        (error) => console.error('โหลด settings ไม่สำเร็จ', error),
      ),
    [],
  );

  const updateSettings = async (changes) => {
    await setDoc(doc(db, 'settings', 'main'), { ...settings, ...changes }, { merge: true });
  };

  const getStatusColor = (label) => settings.statuses.find((s) => s.label === label)?.color ?? '#6B7280';

  return { settings, loading, updateSettings, getStatusColor };
}
