import React from 'react';
import { Sun, Heart } from 'lucide-react';
import { SonCaMascot } from './SonCaMascot';

interface ScreenTimeBannerProps {
  open: boolean;
  minutesElapsed: number;
  customMascotDataUrl?: string;
  onDismiss: () => void;
  onSpeakReminder: () => void;
}

export const ScreenTimeBanner: React.FC<ScreenTimeBannerProps> = ({
  open,
  minutesElapsed,
  customMascotDataUrl,
  onDismiss,
  onSpeakReminder,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="screen-time-title"
    >
      <div className="bg-[#FFFDF7] rounded-3xl border-2 border-[#F5C76B] shadow-xl max-w-lg w-full p-6 animate-bloom">
        <div className="flex items-center gap-2 text-[#B47412] font-bold text-sm mb-3">
          <Sun className="w-5 h-5" />
          <span>Giờ nghỉ mắt và vận động cùng Sơn Ca ({minutesElapsed} phút rồi!)</span>
        </div>

        <h2 id="screen-time-title" className="text-2xl font-display font-bold text-[#1E293B] mb-4 leading-snug">
          “Bé đã học rất chăm chỉ rồi. Mình cùng nghỉ mắt một chút, uống một ngụm nước rồi chơi tiếp nhé!”
        </h2>

        <SonCaMascot
          mood="tam_biet"
          message="Bé đứng dậy vươn vai thật cao, uống một ngụm nước mát và nhìn ra cây xanh ngoài cửa sổ một lát nhé!"
          customMascotDataUrl={customMascotDataUrl}
          onSpeak={onSpeakReminder}
        />

        <div className="grid grid-cols-3 gap-2.5 mt-4 text-center">
          <div className="bg-[#DCFCE7] rounded-2xl p-3">
            <div className="text-2xl mb-1">🤸</div>
            <div className="text-xs font-bold text-[#166534]">Vươn vai 5 lần</div>
          </div>
          <div className="bg-[#E0F2FE] rounded-2xl p-3">
            <div className="text-2xl mb-1">💧</div>
            <div className="text-xs font-bold text-[#075985]">Uống nước mát</div>
          </div>
          <div className="bg-[#FEF3C7] rounded-2xl p-3">
            <div className="text-2xl mb-1">🌳</div>
            <div className="text-xs font-bold text-[#92400E]">Ngắm cây xanh</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 w-full py-3.5 px-5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Heart className="w-5 h-5" />
          Bé đã nghỉ mắt và vận động xong rồi!
        </button>
      </div>
    </div>
  );
};
