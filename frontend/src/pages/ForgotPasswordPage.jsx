import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/auth/forgot-password', { email });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold">Forgot password</h2>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-6 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Email" />
        <button className="mt-6 w-full rounded-xl bg-cyan-500 px-4 py-3 font-medium text-slate-950">Send reset link</button>
        <p className="mt-4 text-sm text-slate-400"><Link to="/login" className="text-cyan-400">Back to login</Link></p>
      </form>
    </main>
  );
}
