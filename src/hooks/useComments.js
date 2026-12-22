import { useEffect, useState } from 'react';
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function useComments(projectId) {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (!projectId) return undefined;
    return onSnapshot(
      query(collection(db, 'projects', projectId, 'comments'), orderBy('createdAt', 'asc')),
      (snapshot) => setComments(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => console.error('โหลด comments ไม่สำเร็จ', error),
    );
  }, [projectId]);

  const addComment = async (text, author) => {
    await addDoc(collection(db, 'projects', projectId, 'comments'), {
      text,
      author,
      createdAt: serverTimestamp(),
    });
  };

  return { comments, addComment };
}
