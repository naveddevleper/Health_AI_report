import { useState } from 'react';
import Uploader from '../components/Uploader';
import LoadingAnimation from '../components/LoadingAnimation';
import api from '../services/api';

export default function UploadPage() {
  const [loading, setLoading] = useState(false);

  const handleUpload = async ({ file, title }) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    try {
      await api.post('/reports/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="text-2xl font-semibold">Upload a report</h2>
        <p className="mt-2 text-slate-400">Upload PDF, JPG, or PNG files to begin analysis.</p>
      </div>
      {loading ? <LoadingAnimation /> : <Uploader onUpload={handleUpload} />}
    </div>
  );
}
