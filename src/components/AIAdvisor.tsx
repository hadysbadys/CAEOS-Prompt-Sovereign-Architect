import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Send, X, Loader2, Sparkles, ChevronDown, Bot, User, Trash2 } from "lucide-react";

interface Message {
  role: "user" | "advisor";
  textAr: string;
  textEn: string;
  time: string;
}

interface AIAdvisorProps {
  constitution: any;
  blueprint: any;
  locale: "ar" | "en";
  projectName?: string;
}

const SUGGESTIONS_AR = [
  "هل يمكن استخدام localStorage لتخزين JWT؟",
  "ما أفضل استراتيجية للمصادقة في هذا المشروع؟",
  "هل يتوافق استخدام MongoDB مع دستور المشروع؟",
  "كيف يمكنني تطبيق قانون الأمان رقم 1؟",
];
const SUGGESTIONS_EN = [
  "Can I use localStorage to store JWTs?",
  "What's the best auth strategy for this project?",
  "Is MongoDB compatible with this project's constitution?",
  "How do I implement Constitutional Law #1?",
];

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ constitution, blueprint, locale, projectName }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamText, setStreamText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: "advisor",
        textAr: `مرحباً! أنا المستشار الدستوري لمشروع "${projectName || "مشروعك"}". \n\nأعرف دستورك بالكامل (${constitution?.laws?.length || 0} قوانين) والـ Blueprint التقني (${blueprint?.files?.length || 0} ملفاً). اطرح أي سؤال وسأجيبك بناءً على قوانين مشروعك تحديداً — لا إجابات عامة.`,
        textEn: `Hello! I'm the Constitutional Advisor for "${projectName || "your project"}". \n\nI know your full constitution (${constitution?.laws?.length || 0} laws) and technical blueprint (${blueprint?.files?.length || 0} files). Ask me anything and I'll answer based on your specific project laws — no generic answers.`,
        time: new Date().toLocaleTimeString(),
      }]);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const sendMessage = async (text?: string) => {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput("");

    const userMsg: Message = {
      role: "user",
      textAr: q, textEn: q,
      time: new Date().toLocaleTimeString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setStreamText("");

    const lawsSummary = (constitution?.laws || []).map((l: any, i: number) =>
      `القانون ${i + 1}: ${l.titleAr || l.titleEn} — ${l.bodyAr || l.bodyEn || ""}`
    ).join("\n");

    const filesSummary = (blueprint?.files || []).slice(0, 8).map((f: any) =>
      `${f.path}: ${f.type || ""}`
    ).join(", ");

    try {
      const res = await fetch("/api/ai/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          constitutionLaws: lawsSummary,
          constitutionHash: constitution?.hash,
          projectName,
          filesSummary,
          locale,
        })
      });

      if (!res.ok || !res.body) {
        throw new Error("API error");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const raw = line.slice(6).trim();
            if (raw === "[DONE]") continue;
            try {
              const parsed = JSON.parse(raw);
              const token = parsed.choices?.[0]?.delta?.content || "";
              full += token;
              setStreamText(full);
            } catch {}
          }
        }
      }

      const advisorMsg: Message = {
        role: "advisor",
        textAr: full || "لم أتمكن من توليد إجابة، حاول مجدداً.",
        textEn: full || "Could not generate a response, please try again.",
        time: new Date().toLocaleTimeString(),
      };
      setMessages(prev => [...prev, advisorMsg]);
      setStreamText("");
    } catch (err: any) {
      setMessages(prev => [...prev, {
        role: "advisor",
        textAr: "❌ خطأ في الاتصال — تأكد من مفتاح DashScope وأعد المحاولة.",
        textEn: "❌ Connection error — check DashScope key and retry.",
        time: new Date().toLocaleTimeString(),
      }]);
      setStreamText("");
    } finally {
      setLoading(false);
    }
  };

  const suggestions = locale === "ar" ? SUGGESTIONS_AR : SUGGESTIONS_EN;

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/25 hover:border-purple-500/50 text-purple-300 hover:text-purple-200 transition-all text-xs font-mono font-bold"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {locale === "ar" ? "المستشار الدستوري" : "Constitutional Advisor"}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 right-6 z-[80] w-[clamp(320px,90vw,440px)] bg-[#07090f] border border-purple-900/30 rounded-2xl shadow-[0_20px_80px_rgba(168,85,247,0.15)] flex flex-col overflow-hidden"
            style={{ maxHeight: "min(600px, 80vh)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-gradient-to-r from-purple-900/20 to-transparent shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                  <Shield className="h-3.5 w-3.5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white font-mono">
                    {locale === "ar" ? "المستشار الدستوري" : "Constitutional Advisor"}
                  </p>
                  <p className="text-[9px] text-purple-400/70 font-mono">
                    {constitution?.hash ? `Hash: ${constitution.hash.slice(0, 12)}…` : "CAEOS AI"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 1 && (
                  <button
                    onClick={() => setMessages([])}
                    className="h-6 w-6 rounded hover:bg-white/10 flex items-center justify-center text-gray-600 hover:text-gray-400 transition-all"
                    title={locale === "ar" ? "مسح المحادثة" : "Clear chat"}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="h-6 w-6 rounded hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`h-6 w-6 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                    msg.role === "advisor"
                      ? "bg-purple-500/15 border border-purple-500/30"
                      : "bg-emerald-500/15 border border-emerald-500/30"
                  }`}>
                    {msg.role === "advisor"
                      ? <Bot className="h-3 w-3 text-purple-400" />
                      : <User className="h-3 w-3 text-emerald-400" />
                    }
                  </div>
                  <div className={`max-w-[78%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                    <div className={`px-3 py-2.5 rounded-xl text-[11px] leading-relaxed font-mono whitespace-pre-wrap ${
                      msg.role === "advisor"
                        ? "bg-white/[0.04] border border-white/5 text-gray-300"
                        : "bg-purple-500/15 border border-purple-500/25 text-purple-200"
                    }`}>
                      {locale === "ar" ? msg.textAr : msg.textEn}
                    </div>
                    <span className="text-[9px] text-gray-600 font-mono px-1">{msg.time}</span>
                  </div>
                </motion.div>
              ))}

              {/* Streaming */}
              {loading && streamText && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2.5">
                  <div className="h-6 w-6 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mt-0.5 shrink-0">
                    <Bot className="h-3 w-3 text-purple-400" />
                  </div>
                  <div className="max-w-[78%] px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/5 text-gray-300 text-[11px] leading-relaxed font-mono whitespace-pre-wrap">
                    {streamText}<span className="animate-pulse text-purple-400">▋</span>
                  </div>
                </motion.div>
              )}
              {loading && !streamText && (
                <div className="flex items-center gap-2 px-3">
                  <Loader2 className="h-3.5 w-3.5 text-purple-400 animate-spin" />
                  <span className="text-[10px] font-mono text-gray-500">
                    {locale === "ar" ? "يحلّل الدستور..." : "Analyzing constitution..."}
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && !loading && (
              <div className="px-4 pb-3 flex flex-wrap gap-1.5 shrink-0">
                {suggestions.slice(0, 3).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(s)}
                    className="text-[10px] font-mono px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-purple-500/10 border border-white/8 hover:border-purple-500/30 text-gray-500 hover:text-purple-300 transition-all text-right"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-3 pb-3 shrink-0">
              <div className="flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-xl px-3 py-2 focus-within:border-purple-500/40 transition-colors">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  placeholder={locale === "ar" ? "اسأل عن الدستور أو الـ Blueprint..." : "Ask about constitution or blueprint..."}
                  className="flex-1 bg-transparent text-[11px] font-mono text-gray-300 placeholder-gray-600 outline-none text-right"
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  disabled={loading}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  className="h-6 w-6 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 flex items-center justify-center text-purple-400 hover:text-purple-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send className="h-3 w-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAdvisor;
