import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`).then(() => setStatus('Email verified successfully')).catch(() => setStatus('Verification failed'));
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold">Email Verification</h2>
        <p className="mt-4 text-slate-400">{status}</p>
        <Link to="/login" className="mt-6 inline-block text-cyan-400">Go to login</Link>
      </div>
    </main>
  );
}
