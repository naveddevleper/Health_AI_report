import { useEffect, useMemo, useRef, useState } from 'react';

const suggestedQuestions = [
  'Summarize this report in simple terms',
  'What tests look abnormal?',
  'What should I ask my doctor next?',
  'Give me a step-by-step plan for follow-up',
];

export default function ChatUI() {
  const [messages, setMessages] = useState([
    {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: 'I can help explain your report, identify abnormal findings, and suggest follow-up questions for your doctor.',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (customInput = input) => {
    if (!customInput.trim() && !attachedFile) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: customInput.trim(),
      createdAt: new Date().toISOString(),
      fileName: attachedFile?.name || null,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setAttachedFile(null);
    setIsTyping(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Here is a streamlined response to: "${customInput.trim()}".\n\n- Key takeaway: review the abnormal values with your clinician.\n- Recommended action: schedule a follow-up and bring this summary to your appointment.\n\n\`\`\`js\nconst nextStep = 'Confirm with your doctor';\n\`\`\``,
          createdAt: new Date().toISOString(),
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  const regenerateLastAssistant = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      handleSend(lastUser.content);
    }
  };

  const renderMarkdown = (content) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-3 whitespace-pre-wrap text-sm leading-7">
        {lines.map((line, index) => {
          if (line.startsWith('```')) {
            return (
              <pre key={index} className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-cyan-300">
                <code>{lines[index + 1] || ''}</code>
              </pre>
            );
          }
          return <p key={index}>{line}</p>;
        })}
      </div>
    );
  };

  const voiceInput = () => {
    setIsListening((prev) => !prev);
  };

  const voiceOutput = () => {
    if ('speechSynthesis' in window) {
      const message = messages[messages.length - 1]?.content || 'No message available';
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex h-[78vh] flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl">
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 md:max-w-[80%] ${message.role === 'user' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100'}`}>
                {message.fileName && <div className="mb-2 text-xs opacity-70">📎 {message.fileName}</div>}
                {renderMarkdown(message.content)}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-800 px-4 py-3 text-slate-300">
                <span className="animate-pulse">Thinking</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-950/60 p-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((question) => (
              <button key={question} onClick={() => handleSend(question)} className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-cyan-500">
                {question}
              </button>
            ))}
          </div>

          {attachedFile && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-300">
              Attached: {attachedFile.name}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex flex-col gap-2 rounded-2xl border border-slate-700 bg-slate-900 p-2 md:flex-row">
            <label className="flex cursor-pointer items-center rounded-xl border border-dashed border-slate-700 px-3 py-2 text-sm text-slate-400">
              <span>📎</span>
              <input type="file" className="hidden" onChange={(e) => setAttachedFile(e.target.files?.[0] || null)} />
            </label>
            <button type="button" onClick={voiceInput} className={`rounded-xl px-3 py-2 text-sm ${isListening ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300'}`}>
              {isListening ? '🎙 Listening' : '🎙 Voice'}
            </button>
            <button type="button" onClick={voiceOutput} className="rounded-xl bg-slate-800 px-3 py-2 text-sm text-slate-300">🔊 Speak</button>
            <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none" placeholder="Ask about your report..." />
            <button type="submit" className="rounded-xl bg-cyan-500 px-4 py-3 text-sm font-medium text-slate-950">Send</button>
          </form>

          <div className="flex justify-end">
            <button onClick={regenerateLastAssistant} className="text-sm text-cyan-400">Regenerate response</button>
          </div>
        </div>
      </div>
    </div>
  );
}
