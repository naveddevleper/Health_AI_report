export default function LoadingAnimation() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-cyan-400">
      <span className="h-3 w-3 animate-pulse rounded-full bg-cyan-400" />
      <span>Processing your report...</span>
    </div>
  );
}
