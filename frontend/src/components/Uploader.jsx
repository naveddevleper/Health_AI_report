import { useState } from 'react';

export default function Uploader({ onUpload }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    onUpload({ file, title });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-700 bg-slate-900/80 p-6 shadow-xl">
      <h3 className="text-xl font-semibold">Upload Report</h3>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Report title" className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" />
      <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-4 w-full rounded-xl border border-dashed border-slate-700 px-4 py-6" />
      <button type="submit" className="mt-6 rounded-xl bg-cyan-500 px-4 py-3 font-medium text-slate-950">Start Analysis</button>
    </form>
  );
}
