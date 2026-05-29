import React, { useEffect } from "react";
import { X, Shield } from "lucide-react";
import VideoTemplate from "./video/VideoTemplate";

interface VideoModalProps {
  onClose: () => void;
  onOpenTutorial?: () => void;
  locale?: "ar" | "en";
}

export const VideoModal: React.FC<VideoModalProps> = ({ onClose, onOpenTutorial, locale = "ar" }) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" />

      {/* Modal container */}
      <div
        className="relative w-full max-w-5xl mx-4 aspect-video rounded-2xl overflow-hidden border border-emerald-900/30 shadow-[0_0_100px_rgba(16,185,129,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/70 to-transparent">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-mono font-bold text-emerald-400/80 tracking-widest uppercase">CAEOS</span>
            <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded font-mono">
              {locale === "ar" ? "الفيديو التعريفي" : "Intro Video"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onOpenTutorial && (
              <button
                onClick={onOpenTutorial}
                className="text-[11px] font-mono text-emerald-400/70 hover:text-emerald-300 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all"
              >
                {locale === "ar" ? "دليل الاستخدام →" : "Tutorial →"}
              </button>
            )}
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Video content — the animated VideoTemplate */}
        <div className="w-full h-full">
          <VideoTemplate />
        </div>

        {/* Bottom gradient bar */}
        <div className="absolute bottom-0 left-0 right-0 z-20 h-12 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};

export default VideoModal;
