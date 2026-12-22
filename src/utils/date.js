import { format } from 'date-fns';

export const formatDate = (value) => (value ? format(new Date(value), 'dd/MM/yyyy') : '-');

// รองรับทั้ง Firestore Timestamp และ Date
export const formatDateTime = (value) =>
  value ? format(value.toDate ? value.toDate() : new Date(value), 'dd/MM/yyyy HH:mm') : '';
