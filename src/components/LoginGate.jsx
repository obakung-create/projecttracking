import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { isMember, login, logout, resetPassword } from '../auth';
import { auth } from '../firebase';

const ERRORS = {
  'auth/network-request-failed': 'เชื่อมต่ออินเทอร์เน็ตไม่ได้ กรุณาลองใหม่',
  'auth/too-many-requests': 'ลองผิดหลายครั้งเกินไป กรุณารอสักครู่',
};

export default function LoginGate({ children }) {
  // loading | signedOut | denied | error | ready
  const [state, setState] = useState('loading');

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) {
          setState('signedOut');
          return;
        }
        setState('loading');
        try {
          setState((await isMember(user.uid)) ? 'ready' : 'denied');
        } catch (error) {
          console.error('ตรวจสอบสิทธิ์ไม่สำเร็จ', error);
          setState('error');
        }
      }),
    [],
  );

  if (state === 'ready') return children;
  if (state === 'loading') return <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
      {state === 'signedOut' ? (
        <LoginForm />
      ) : (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-full max-w-sm text-center">
          <p className="text-gray-900 font-semibold">
            {state === 'denied' ? 'บัญชีนี้ยังไม่ได้รับสิทธิ์เข้าใช้งาน' : 'ตรวจสอบสิทธิ์ไม่สำเร็จ'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {state === 'denied' ? 'กรุณาติดต่อผู้ดูแลระบบ' : 'กรุณาออกจากระบบแล้วลองใหม่'}
          </p>
          <button onClick={logout} className="mt-4 text-sm text-indigo-600 hover:underline">
            ออกจากระบบ
          </button>
        </div>
      )}
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [shake, setShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const inputClass = `w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
    error
      ? 'border-red-400 focus:ring-red-300 bg-red-50'
      : 'border-gray-300 focus:ring-indigo-400 focus:border-indigo-400'
  }`;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await login(email, password);
    } catch (err) {
      setError(ERRORS[err.code] ?? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่');
      setPassword('');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    setNotice('');
    if (!email.trim()) {
      setError('กรุณากรอกอีเมลก่อนกดลืมรหัสผ่าน');
      return;
    }
    setError('');
    try {
      await resetPassword(email);
      setNotice('ถ้าอีเมลนี้มีบัญชีอยู่ ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้');
    } catch (err) {
      setError(ERRORS[err.code] ?? 'ส่งลิงก์ไม่สำเร็จ กรุณาตรวจสอบอีเมล');
    }
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-full max-w-sm ${shake ? 'animate-shake' : ''}`}
    >
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl mb-4 shadow-md">
          📋
        </div>
        <h1 className="text-xl font-bold text-gray-900">Project Tracker</h1>
        <p className="text-sm text-gray-400 mt-1">กรุณาเข้าสู่ระบบเพื่อใช้งาน</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          aria-label="อีเมล"
          autoComplete="username"
          placeholder="อีเมล"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError('');
          }}
          required
          autoFocus
          className={inputClass}
        />
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            aria-label="รหัสผ่าน"
            autoComplete="current-password"
            placeholder="รหัสผ่าน"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError('');
            }}
            required
            className={`${inputClass} pr-11`}
          />
          <button
            type="button"
            aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        {error && <p className="text-xs text-red-500 text-center">{error}</p>}
        {notice && <p className="text-xs text-green-600 text-center">{notice}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          เข้าสู่ระบบ
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-full text-xs text-gray-400 hover:text-indigo-600 transition-colors"
        >
          ลืมรหัสผ่าน
        </button>
      </form>
    </div>
  );
}
