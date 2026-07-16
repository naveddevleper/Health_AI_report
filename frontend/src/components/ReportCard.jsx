import { Link } from 'react-router-dom';

export default function ReportCard({ report }) {
  return (
    <Link to={`/reports/${report.id}`} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg transition hover:border-cyan-500">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{report.title}</h3>
        <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs text-cyan-400">{report.status}</span>
      </div>
      <p className="mt-3 text-sm text-slate-400">{report.summary || 'Waiting for AI analysis.'}</p>
    </Link>
  );
}
