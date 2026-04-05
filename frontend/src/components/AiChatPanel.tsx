import { useState } from "react";
import { api } from "@/api/client";
import { useAuthStore } from "@/store/authStore";

export function AiChatPanel() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "Hi! Ask me about listings, budgets, or cities — e.g. “2BHK under 50L in Mumbai”." },
  ]);
  const [loading, setLoading] = useState(false);
  const accessToken = useAuthStore((s) => s.accessToken);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
    try {
      const data = await api<{ reply: string }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: text }),
        token: accessToken,
      });
      setMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `Sorry, something went wrong: ${(e as Error).message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 rounded-full bg-brand-600 text-white shadow-lg px-5 py-3 text-sm font-medium hover:bg-brand-700"
      >
        AI Assistant
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-end p-4 sm:p-8 pointer-events-none">
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col max-h-[min(560px,80vh)]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="font-semibold text-slate-800">Assistant</span>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-lg px-3 py-2 max-w-[90%] ${
                    m.role === "user"
                      ? "ml-auto bg-brand-600 text-white"
                      : "mr-auto bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {loading && <div className="text-slate-400 text-xs">Thinking…</div>}
            </div>
            <div className="p-3 border-t border-slate-100 flex gap-2">
              <input
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                placeholder="Ask anything…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <button
                type="button"
                onClick={send}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
