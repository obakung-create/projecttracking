import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export default function useProject(id) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return undefined;
    return onSnapshot(
      doc(db, 'projects', id),
      (snapshot) => {
        setProject(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
        setLoading(false);
      },
      (error) => console.error('โหลด project ไม่สำเร็จ', error),
    );
  }, [id]);

  return { project, loading };
}
