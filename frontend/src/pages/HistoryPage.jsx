import { useEffect, useState } from 'react';
import ReportCard from '../components/ReportCard';
import api from '../services/api';

export default function HistoryPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api.get('/reports').then(({ data }) => setReports(data));
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="text-2xl font-semibold">History</h2>
        <p className="mt-2 text-slate-400">Review your previously uploaded and analyzed reports.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </div>
    </div>
  );
}
