import React, { useState, useRef, useEffect } from "react";
import { X, Send, GraduationCap, Zap, ChevronDown, ChevronUp } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  text: string;
  ts: number;
}

interface Props {
  constitution: any;
  projectName?: string;
  locale?: string;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

const SUGGESTED_AR = [
  "لماذا يُعدّ قانون الأمان ضرورياً؟",
  "كيف أُطبّق هذا الدستور في Express.js؟",
  "ما الفرق بين قانون الجودة والحوكمة؟",
  "كيف أختبر الامتثال لقانون المعمارية؟",
  "ما أفضل ممارسات لتطبيق قانون قاعدة البيانات؟",
];

const SUGGESTED_EN = [
  "Why is the security law critical?",
  "How do I implement this constitution in Express.js?",
  "What's the difference between quality and governance laws?",
  "How can I test compliance with the architecture law?",
  "What are best practices for the database law?",
];

export default function ConstitutionCoach({ constitution, projectName, locale, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const [messages, setMessages] = useState<Message[]>([{
    role: "assistant",
    text: isAr
      ? `مرحباً! أنا مدرّبك الدستوري الشخصي 🎓\n\nأنا مُدرَّب على دستور مشروع "${projectName || "CAEOS"}" وأستطيع الإجابة عن أي سؤال حول قوانينه الهندسية.\n\nاسألني: لماذا هذا القانون؟ كيف أُطبّقه؟ ما البدائل؟`
      : `Hello! I'm your Constitutional AI Coach 🎓\n\nI'm trained on the constitution of "${projectName || "CAEOS"}" and can answer any question about its engineering laws.\n\nAsk me: Why this law? How to implement it? What are the alternatives?`,
    ts: Date.now(),
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggested, setShowSuggested] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput("");
    setShowSuggested(false);
    setMessages(m => [...m, { role: "user", text: q, ts: Date.now() }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, constitution, projectName, locale }),
      });
      if (!res.ok) throw new Error("Coach failed");
      const data = await res.json();
      setMessages(m => [...m, { role: "assistant", text: data.answer || "لا إجابة متاحة", ts: Date.now() }]);
    } catch (err: any) {
      addToast("error", isAr ? "فشل المدرّب — حاول مجدداً" : "Coach failed — try again");
      setMessages(m => [...m, { role: "assistant", text: isAr ? "عذراً، حدث خطأ. حاول مجدداً." : "Sorry, an error occurred. Please try again.", ts: Date.now() }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const lawCount = (constitution?.laws || []).length;

  return (
    <div
      className="fixed bottom-4 right-4 z-[200] flex flex-col shadow-[0_0_60px_rgba(99,102,241,0.25)]"
      style={{ width: minimized ? 280 : 380, fontFamily: "Tajawal,sans-serif" }}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-t-2xl cursor-pointer select-none"
        onClick={() => setMinimized(m => !m)}
      >
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-white/15 flex items-center justify-center">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-sm">{isAr ? "المدرّب الدستوري" : "Constitution Coach"}</div>
            <div className="text-indigo-200 text-[10px]">{isAr ? `${lawCount} قوانين نشطة` : `${lawCount} active laws`}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={e => { e.stopPropagation(); setMinimized(m => !m); }} className="text-white/70 hover:text-white transition-colors">
            {minimized ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <button onClick={e => { e.stopPropagation(); onClose(); }} className="text-white/70 hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-[#080f1d] border-x border-indigo-900/30 p-3 space-y-3" style={{ maxHeight: 380 }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="h-6 w-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5 mr-2">
                    <span className="text-[10px]">🎓</span>
                  </div>
                )}
                <div
                  className={`max-w-[82%] px-3 py-2 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-[#0d1827] border border-indigo-900/40 text-gray-300 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="h-6 w-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5 mr-2">
                  <span className="text-[10px]">🎓</span>
                </div>
                <div className="px-3 py-2 rounded-xl bg-[#0d1827] border border-indigo-900/40">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => <div key={i} className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested questions */}
          {showSuggested && (
            <div className="bg-[#080f1d] border-x border-indigo-900/30 px-3 py-2 space-y-1.5">
              <div className="text-[10px] text-gray-600 font-mono uppercase tracking-wider mb-1">{isAr ? "أسئلة مقترحة" : "Suggested"}</div>
              {(isAr ? SUGGESTED_AR : SUGGESTED_EN).slice(0, 3).map((q, i) => (
                <button
                  key={i}
                  onClick={() => send(q)}
                  className="w-full text-[11px] text-indigo-400 hover:text-indigo-300 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-900/30 rounded-lg px-2 py-1.5 text-right transition-all cursor-pointer"
                  style={{ textAlign: isAr ? "right" : "left" }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="bg-[#080f1d] border border-indigo-900/30 rounded-b-2xl p-3">
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder={isAr ? "اسأل عن قوانين دستورك…" : "Ask about your constitution laws…"}
                rows={2}
                className="flex-1 bg-[#0d1827] border border-indigo-900/40 rounded-xl px-3 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500/60 resize-none"
                style={{ textAlign: isAr ? "right" : "left" }}
              />
              <button
                onClick={() => send(input)}
                disabled={!input.trim() || loading}
                className="h-8 w-8 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="text-[9px] text-gray-700 mt-1 text-center font-mono">Enter → {isAr ? "إرسال" : "send"} · Shift+Enter → {isAr ? "سطر جديد" : "new line"}</div>
          </div>
        </>
      )}
    </div>
  );
}
