import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col px-6 py-20">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">AI Health Report Translator</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Understand your health reports in plain language.</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">Upload PDFs or scans, extract report text, and receive summaries, next steps, and AI guidance instantly.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/login" className="rounded-xl bg-cyan-500 px-5 py-3 font-medium text-slate-950">Get Started</Link>
            <Link to="/dashboard" className="rounded-xl border border-slate-700 px-5 py-3 font-medium">Open Dashboard</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
