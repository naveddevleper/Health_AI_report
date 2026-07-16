export default function Charts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h3 className="font-semibold">Abnormalities</h3>
        <div className="mt-6 h-32 rounded-xl bg-gradient-to-r from-cyan-500/40 to-rose-500/40" />
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h3 className="font-semibold">Trends</h3>
        <div className="mt-6 h-32 rounded-xl bg-gradient-to-r from-emerald-500/40 to-cyan-500/40" />
      </div>
    </div>
  );
}
