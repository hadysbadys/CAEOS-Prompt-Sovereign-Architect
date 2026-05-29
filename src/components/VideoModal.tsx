import React, { useEffect } from "react";
import { X } from "lucide-react";
import { PromoVideo } from "./PromoVideo";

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
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/96 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-5xl mx-auto rounded-2xl overflow-hidden border border-emerald-900/30 shadow-[0_0_100px_rgba(16,185,129,0.12)]"
        style={{ aspectRatio: "16/9", maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close + tutorial buttons overlaid on top-right */}
        <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-end px-4 pt-3 gap-2 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            {onOpenTutorial && (
              <button
                onClick={onOpenTutorial}
                className="text-[11px] font-mono text-emerald-400/80 hover:text-emerald-300 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all backdrop-blur-sm"
              >
                {locale === "ar" ? "دليل الاستخدام →" : "Tutorial →"}
              </button>
            )}
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg bg-black/60 hover:bg-white/20 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all backdrop-blur-sm"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Promo Video — full component with ElevenLabs audio */}
        <div className="w-full h-full">
          <PromoVideo locale={locale} autoPlay={false} />
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
