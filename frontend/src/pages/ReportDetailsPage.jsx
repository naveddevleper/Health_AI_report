import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import MedicalTable from '../components/MedicalTable';
import api from '../services/api';

export default function ReportDetailsPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get(`/reports/${id}`).then(({ data }) => setReport(data));
  }, [id]);

  if (!report) return <div className="text-slate-400">Loading report...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="text-2xl font-semibold">{report.title}</h2>
        <p className="mt-3 whitespace-pre-line text-slate-400">{report.summary || report.extractedText}</p>
      </div>
      <MedicalTable tests={report.medicalTests || []} />
    </div>
  );
}
