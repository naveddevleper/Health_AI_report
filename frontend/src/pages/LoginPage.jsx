import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.user, data.accessToken);
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold">Welcome back</h2>
        <p className="mt-2 text-sm text-slate-400">Sign in to review and translate your reports.</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-6 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Email" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Password" />
        <button className="mt-6 w-full rounded-xl bg-cyan-500 px-4 py-3 font-medium text-slate-950">Sign In</button>
        <button type="button" onClick={() => api.post('/auth/google', { token: 'demo-google-token' }).then(({ data }) => { login(data.user, data.accessToken); navigate('/dashboard'); })} className="mt-4 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm">Continue with Google</button>
        <div className="mt-4 flex justify-between text-sm text-slate-400">
          <Link to="/forgot-password" className="text-cyan-400">Forgot password?</Link>
          <Link to="/register" className="text-cyan-400">Create account</Link>
        </div>
      </form>
    </main>
  );
}
