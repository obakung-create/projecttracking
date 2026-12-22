import { useState } from 'react';

// รหัสเข้าใช้งานร่วมกันของทีม ตรวจในเบราว์เซอร์เท่านั้น ไม่ได้ป้องกันฐานข้อมูล
const PASSWORD = 'planning';
const STORAGE_KEY = 'pt_auth';

export function logout() {
  sessionStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

export default function LoginGate({ children }) {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(STORAGE_KEY) === '1');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (unlocked) return children;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (password === PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, '1');
      setUnlocked(true);
      return;
    }
    setError(true);
    setPassword('');
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div
        className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-full max-w-sm ${shake ? 'animate-shake' : ''}`}
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl mb-4 shadow-md">
            📋
          </div>
          <h1 className="text-xl font-bold text-gray-900">Project Tracker</h1>
          <p className="text-sm text-gray-400 mt-1">กรุณาใส่รหัสผ่านเพื่อเข้าใช้งาน</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              aria-label="รหัสผ่าน"
              placeholder="รหัสผ่าน"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(false);
              }}
              autoFocus
              className={`w-full px-4 py-3 pr-11 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
                error
                  ? 'border-red-400 focus:ring-red-300 bg-red-50'
                  : 'border-gray-300 focus:ring-indigo-400 focus:border-indigo-400'
              }`}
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
          {error && <p className="text-xs text-red-500 text-center">รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่</p>}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            เข้าสู่ระบบ
          </button>
        </form>
      </div>
    </div>
  );
}
