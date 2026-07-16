import ChatUI from '../components/ChatUI';

export default function AIChatPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <h2 className="text-2xl font-semibold">AI Chat</h2>
        <p className="mt-2 text-slate-400">Ask follow-up questions about your medical report.</p>
      </div>
      <ChatUI />
    </div>
  );
}
