import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

export default function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, 'projects'), orderBy('createdAt', 'desc')),
        (snapshot) => {
          setProjects(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        (error) => console.error('โหลด projects ไม่สำเร็จ', error),
      ),
    [],
  );

  const addProject = async (values) => {
    await addDoc(collection(db, 'projects'), {
      ...values,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const updateProject = async (id, values) => {
    await updateDoc(doc(db, 'projects', id), { ...values, updatedAt: serverTimestamp() });
  };

  const deleteProject = async (id) => {
    await deleteDoc(doc(db, 'projects', id));
  };

  return { projects, loading, addProject, updateProject, deleteProject };
}
