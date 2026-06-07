import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Wifi, WifiOff, MessageSquare, Send, X, ChevronDown, Zap, Copy, Check } from "lucide-react";
import { useCollaboration, CollabUser, CollabMessage } from "../hooks/useCollaboration";

interface CollaborationHubProps {
  currentStage: number;
  currentTab?: string;
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onRemotePipelineUpdate?: (msg: CollabMessage) => void;
  onStageChange?: (stage: number) => void;
}

function generateRoom(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function getStoredRoom(): string {
  return localStorage.getItem("caeos_collab_room") || generateRoom();
}

function getStoredName(): string {
  const ar = ["المهندس أحمد", "المعمار سارة", "خبير البنية", "المهندس خالد", "الأرشتيكت"];
  return localStorage.getItem("caeos_collab_name") || ar[Math.floor(Math.random() * ar.length)];
}

function UserAvatar({ user, size = "sm" }: { user: CollabUser; size?: "sm" | "md" }) {
  const initial = user.userName.charAt(0);
  const sz = size === "sm" ? "w-7 h-7 text-[11px]" : "w-9 h-9 text-sm";
  return (
    <div
      title={user.userName}
      className={`${sz} rounded-full flex items-center justify-center font-bold text-white border-2 border-[#0a0f1a] shrink-0 relative`}
      style={{ backgroundColor: user.color }}
    >
      {initial}
      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-[#0a0f1a]" />
    </div>
  );
}

export function CollaborationHub({
  currentStage,
  currentTab,
  locale,
  addToast,
  onRemotePipelineUpdate,
  onStageChange,
}: CollaborationHubProps) {
  const ar = locale === "ar";
  const [room] = useState(getStoredRoom);
  const [userName] = useState(getStoredName);
  const [open, setOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [showRoomCopy, setShowRoomCopy] = useState(false);
  const [remoteUpdates, setRemoteUpdates] = useState<CollabMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handlePipelineUpdate = useCallback((msg: CollabMessage) => {
    onRemotePipelineUpdate?.(msg);
    setRemoteUpdates(prev => [...prev.slice(-9), msg]);
    if (msg.stage !== undefined && msg.stage !== currentStage) {
      addToast("info", ar
        ? `${msg.senderName} انتقل للمرحلة ${msg.stage + 1}`
        : `${msg.senderName} moved to Stage ${msg.stage + 1}`);
    }
  }, [onRemotePipelineUpdate, currentStage, ar, addToast]);

  const handlePresence = useCallback((users: CollabUser[]) => {
    // presence updated via users state
  }, []);

  const { connected, myColor, users, chatLog, sendPipelineUpdate, sendChat } = useCollaboration({
    room,
    userName,
    enabled: true,
    onPipelineUpdate: handlePipelineUpdate,
    onPresenceChange: handlePresence,
  });

  // Broadcast stage changes to room
  const prevStageRef = useRef(currentStage);
  useEffect(() => {
    if (currentStage !== prevStageRef.current && connected) {
      sendPipelineUpdate({ stage: currentStage, tab: currentTab, action: "stage_change" });
      prevStageRef.current = currentStage;
    }
  }, [currentStage, currentTab, connected, sendPipelineUpdate]);

  useEffect(() => {
    if (connected) {
      localStorage.setItem("caeos_collab_room", room);
      localStorage.setItem("caeos_collab_name", userName);
    }
  }, [connected, room, userName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    sendChat(chatInput.trim());
    setChatInput("");
  };

  const copyRoom = async () => {
    await navigator.clipboard.writeText(room);
    setShowRoomCopy(true);
    setTimeout(() => setShowRoomCopy(false), 2000);
  };

  const totalOnline = users.length + 1; // +1 for self

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2" dir={ar ? "rtl" : "ltr"}
      style={ar ? { right: "auto", left: "16px" } : {}}>

      {/* Floating Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="w-72 bg-[#0c1220] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 bg-gradient-to-r from-emerald-600/10 to-teal-600/10">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                <span className="text-xs font-bold text-white">
                  {ar ? "التعاون الحي" : "Live Collaboration"}
                </span>
                <span className="text-[10px] text-white/40 font-mono">{totalOnline} {ar ? "أونلاين" : "online"}</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white/70 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Room Code */}
            <div className="px-4 py-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/40 font-mono uppercase">
                  {ar ? "رمز الغرفة:" : "Room Code:"}
                </span>
                <code className="text-sm font-mono font-black text-emerald-400 tracking-widest flex-1">{room}</code>
                <button onClick={copyRoom} className="text-white/30 hover:text-emerald-400 transition-colors">
                  {showRoomCopy ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-[9px] text-white/25 mt-0.5">
                {ar ? "شارك هذا الرمز مع فريقك ليتعاونوا معك" : "Share this code with your team to collaborate"}
              </p>
            </div>

            {/* Active Users */}
            <div className="px-4 py-3 border-b border-white/5 space-y-2">
              <span className="text-[10px] text-white/40 uppercase font-mono">
                {ar ? "المستخدمون النشطون" : "Active Users"}
              </span>
              {/* Self */}
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white border-2 border-[#0a0f1a] relative"
                  style={{ backgroundColor: myColor }}
                >
                  {userName.charAt(0)}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-[#0a0f1a]" />
                </div>
                <span className="text-xs text-white/70 flex-1">{userName}</span>
                <span className="text-[9px] text-emerald-400/70 font-mono">{ar ? "أنت" : "You"}</span>
              </div>
              {/* Remote users */}
              {users.map(u => (
                <div key={u.userId} className="flex items-center gap-2">
                  <UserAvatar user={u} size="sm" />
                  <span className="text-xs text-white/70 flex-1">{u.userName}</span>
                  {u.currentStage !== undefined && (
                    <span className="text-[9px] text-blue-400/70 font-mono">
                      {ar ? `م${u.currentStage + 1}` : `S${u.currentStage + 1}`}
                    </span>
                  )}
                </div>
              ))}
              {users.length === 0 && (
                <p className="text-[10px] text-white/25 italic">
                  {ar ? "في انتظار الآخرين..." : "Waiting for others..."}
                </p>
              )}
            </div>

            {/* Live Activity Feed */}
            {remoteUpdates.length > 0 && (
              <div className="px-4 py-2 border-b border-white/5 space-y-1">
                <span className="text-[9px] text-white/30 uppercase font-mono">{ar ? "النشاط الحي" : "Live Activity"}</span>
                {remoteUpdates.slice(-3).map((u, i) => (
                  <div key={i} className="text-[10px] text-white/50 flex items-center gap-1.5">
                    <Zap className="h-2.5 w-2.5 text-yellow-400 shrink-0" />
                    <span>
                      {u.senderName} {u.action === "stage_change"
                        ? (ar ? `انتقل للمرحلة ${(u.stage || 0) + 1}` : `→ Stage ${(u.stage || 0) + 1}`)
                        : u.action}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Chat */}
            <div className="flex flex-col" style={{ maxHeight: "160px" }}>
              <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5" style={{ minHeight: "60px", maxHeight: "120px" }}>
                {chatLog.length === 0 ? (
                  <p className="text-[10px] text-white/20 italic text-center py-2">
                    {ar ? "ابدأ المحادثة..." : "Start chatting..."}
                  </p>
                ) : chatLog.map((msg, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className="text-[9px] font-bold shrink-0" style={{ color: msg.senderColor || "#10b981" }}>
                      {msg.senderName?.split(" ")[0]}:
                    </span>
                    <span className="text-[10px] text-white/60">{msg.message}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="flex gap-1.5 px-3 pb-3">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder={ar ? "اكتب رسالة..." : "Type a message..."}
                  className="flex-1 bg-black/30 border border-white/8 rounded-lg px-2.5 py-1.5 text-[11px] text-white/70 placeholder-white/20 focus:outline-none focus:border-emerald-500/40"
                />
                <button
                  onClick={sendMessage}
                  className="p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(p => !p)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0c1220] border border-white/10 shadow-lg hover:border-emerald-500/30 transition-all"
      >
        {connected ? (
          <Wifi className="h-4 w-4 text-emerald-400" />
        ) : (
          <WifiOff className="h-4 w-4 text-red-400" />
        )}
        {/* User stack */}
        <div className="flex items-center">
          {[{ color: myColor, name: userName }, ...users.slice(0, 2)].map((u, i) => (
            <div
              key={i}
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white border border-[#0c1220]"
              style={{ backgroundColor: u.color, marginLeft: i > 0 ? "-4px" : "0" }}
            >
              {u.name?.charAt(0)}
            </div>
          ))}
          {totalOnline > 3 && (
            <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white/60 border border-[#0c1220]" style={{ marginLeft: "-4px" }}>
              +{totalOnline - 3}
            </div>
          )}
        </div>
        <span className="text-[11px] font-mono text-white/60 font-bold">{room}</span>
        {open ? <ChevronDown className="h-3 w-3 text-white/30" /> : <Users className="h-3 w-3 text-white/30" />}
      </motion.button>
    </div>
  );
}
