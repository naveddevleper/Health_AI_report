import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/auth/reset-password', { token, password });
    navigate('/login');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold">Reset password</h2>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-6 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="New password" />
        <button className="mt-6 w-full rounded-xl bg-cyan-500 px-4 py-3 font-medium text-slate-950">Reset password</button>
      </form>
    </main>
  );
}
