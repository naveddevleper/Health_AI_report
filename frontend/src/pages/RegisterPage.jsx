import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      navigate('/login');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold">Create account</h2>
        <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="mt-6 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Full name" />
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Email" />
        <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Password" />
        <button className="mt-6 w-full rounded-xl bg-cyan-500 px-4 py-3 font-medium text-slate-950">Register</button>
        <p className="mt-4 text-sm text-slate-400"><Link to="/login" className="text-cyan-400">Already have an account?</Link></p>
      </form>
    </main>
  );
}
