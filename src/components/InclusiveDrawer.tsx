import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  Music2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { InclusiveSettings } from '../types/app';
import {
  getVoiceStatus,
  replayLastSpoken,
  SONCA_GREETING_SPEECH,
  speakText,
  stopBackgroundMusic,
  stopSpeaking,
  subscribeVoiceStatus,
  syncBackgroundMusic,
  type VoiceStatus,
} from '../utils/audio';
import { VoiceSpeakerButton } from './VoiceSpeakerButton';

interface InclusiveDrawerProps {
  open: boolean;
  settings: InclusiveSettings;
  onChange: (next: InclusiveSettings) => void;
  onClose: () => void;
}

export const InclusiveDrawer: React.FC<InclusiveDrawerProps> = ({
  open,
  settings,
  onChange,
  onClose,
}) => {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>(() => getVoiceStatus());

  useEffect(() => {
    return subscribeVoiceStatus(setVoiceStatus);
  }, []);

  if (!open) return null;

  const toggle = (key: keyof InclusiveSettings) => {
    const val = settings[key];
    if (typeof val === 'boolean') {
      const nextVal = !val;
      if (key === 'soundEnabled' && !nextVal) {
        stopSpeaking();
      }
      if (key === 'backgroundMusicEnabled') {
        if (nextVal) {
          syncBackgroundMusic({ enabled: true, volume: settings.bgMusicVolume });
        } else {
          stopBackgroundMusic();
        }
      }
      onChange({ ...settings, [key]: nextVal });
    }
  };

  const handleResetAudioDefaults = () => {
    stopSpeaking();
    stopBackgroundMusic();
    onChange({
      ...settings,
      soundEnabled: true,
      backgroundMusicEnabled: false,
      musicEffectsEnabled: true,
      voiceVolume: 0.9,
      bgMusicVolume: 0.2,
      speechRate: 0.9,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inclusive-title"
    >
      <div className="bg-white rounded-3xl border border-[#DCEAE7] shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] text-[#206B60] flex items-center justify-center shrink-0">
              <Volume2 className="w-6 h-6" />
            </div>
            <div>
              <h2 id="inclusive-title" className="text-xl font-display font-bold text-[#206B60]">
                Âm thanh cùng bé & Hỗ trợ thân thiện
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
                SON CA VOICE – LỜI CÔ DỊU DÀNG · Đồng hành nhẹ nhàng cùng trẻ 3–6 tuổi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Đóng cài đặt âm thanh và hỗ trợ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ============================================================
            PHẦN 1: GÓC CÀI ĐẶT "LỜI CÔ DỊU DÀNG" — SON CA VOICE
           ============================================================ */}
        <section className="rounded-3xl bg-gradient-to-b from-[#F4FBF9] to-[#FFFDF8] border-2 border-[#BFE6E1] p-4 sm:p-5 space-y-4 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#206B60] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4952E]" />
                LỜI CÔ DỊU DÀNG
              </h3>
              <p className="text-xs font-semibold text-[#475569] mt-0.5">
                {voiceStatus.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAudioDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#328A80] text-xs font-bold text-[#334155] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục âm thanh mặc định
            </button>
          </div>

          {voiceStatus.notice && (
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 text-xs font-semibold text-[#92400E] leading-relaxed">
              {voiceStatus.notice}
            </div>
          )}

          {/* 3 Friendly Preschool Audio Toggles */}
          <div className="space-y-2.5">
            {(
              [
                {
                  key: 'soundEnabled',
                  title: 'Lời cô dịu dàng',
                  desc: 'Giọng nữ cô giáo mầm non Việt Nam đọc lời chào, câu hỏi, gợi ý và khen ngợi.',
                  icon: Volume2,
                },
                {
                  key: 'backgroundMusicEnabled',
                  title: 'Nhạc vui của bé',
                  desc: 'Nhạc nền hộp nhạc nhẹ nhàng, tự động nhỏ lại khi cô đọc hướng dẫn.',
                  icon: Music2,
                },
                {
                  key: 'musicEffectsEnabled',
                  title: 'Âm thanh khám phá',
                  desc: 'Hiệu ứng chạm hình, tiếng đếm số, ghép cặp và thí nghiệm dịu tai, không giật mình.',
                  icon: Sparkles,
                },
              ] as const
            ).map((item) => {
              const active = Boolean(settings[item.key]);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggle(item.key)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-white border-[#5EBDB2] shadow-xs'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Icon
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        active ? 'text-[#206B60]' : 'text-[#94A3B8]'
                      }`}
                    />
                    <div>
                      <div className="font-bold text-[#1E293B] text-sm sm:text-base">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                      active ? 'bg-[#328A80] justify-end' : 'bg-[#CBD5E1] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Independent Voice & Background Music Volume Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#1E293B]">
                <span>Âm lượng lời cô</span>
                <span className="text-[#206B60] tabular-nums">
                  {Math.round(settings.voiceVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={Math.round(settings.voiceVolume * 100)}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    voiceVolume: Number(e.target.value) / 100,
                  })
                }
                aria-label="Âm lượng lời cô"
                className="w-full accent-[#328A80] cursor-pointer"
              />
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#1E293B]">
                <span>Âm lượng nhạc nền</span>
                <span className="text-[#206B60] tabular-nums">
                  {Math.round(settings.bgMusicVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={55}
                step={5}
                value={Math.round(settings.bgMusicVolume * 100)}
                onChange={(e) => {
                  const nextVol = Number(e.target.value) / 100;
                  onChange({ ...settings, bgMusicVolume: nextVol });
                  if (settings.backgroundMusicEnabled) {
                    syncBackgroundMusic({ enabled: true, volume: nextVol });
                  }
                }}
                aria-label="Âm lượng nhạc nền"
                className="w-full accent-[#328A80] cursor-pointer"
              />
            </div>
          </div>

          {/* Speech Rate Selector */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#1E293B] text-sm flex items-center gap-1.5">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#328A80]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#94A3B8]" />
                )}
                Tốc độ lời cô đọc
              </span>
              <span className="text-xs font-bold text-[#64748B]">
                Mặc định dịu dàng (0.90x)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Nghe cô chậm hơn', rate: 0.82 },
                { label: 'Vừa phải dịu dàng', rate: 0.9 },
                { label: 'Nhanh nhẹ', rate: 0.98 },
              ].map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => onChange({ ...settings, speechRate: opt.rate })}
                  className={`py-2 px-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer leading-snug ${
                    Math.abs(settings.speechRate - opt.rate) < 0.04
                      ? 'bg-[#328A80] text-white shadow-xs'
                      : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#334155] hover:bg-[#EAF7F5]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Instant Voice Preview Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <VoiceSpeakerButton
                sourceId="drawer-preview-vi"
                label="Nghe thử giọng cô"
                size="sm"
                variant="emerald"
                showPauseWhileSpeaking
                reduceMotion={settings.reduceMotion}
                className="flex-1 min-w-[155px]"
                onClick={() =>
                  speakText(SONCA_GREETING_SPEECH, {
                    enabled: true,
                    forcePlay: true,
                    userTriggered: true,
                    sourceId: 'drawer-preview-vi',
                    rate: settings.speechRate,
                    volume: settings.voiceVolume,
                    lang: 'vi-VN',
                    tone: 'greeting',
                  })
                }
              />
              <VoiceSpeakerButton
                sourceId="drawer-replay-last"
                label="Nghe cô nói lại"
                size="sm"
                variant="warm"
                reduceMotion={settings.reduceMotion}
                onClick={() =>
                  replayLastSpoken({
                    enabled: true,
                    forcePlay: true,
                    sourceId: 'drawer-replay-last',
                    rate: settings.speechRate,
                    volume: settings.voiceVolume,
                  })
                }
              />
              <VoiceSpeakerButton
                sourceId="drawer-preview-en"
                label="Thử giọng tiếng Anh"
                size="sm"
                variant="sky"
                reduceMotion={settings.reduceMotion}
                onClick={() =>
                  speakText('Hello little friend! Look at the happy red apple!', {
                    enabled: true,
                    forcePlay: true,
                    userTriggered: true,
                    sourceId: 'drawer-preview-en',
                    rate: settings.speechRate,
                    volume: settings.voiceVolume,
                    lang: 'en-US',
                    tone: 'greeting',
                  })
                }
              />
            </div>
          </div>

          <p className="text-[11.5px] font-medium text-[#64748B] leading-relaxed">
            Lưu ý minh bạch: SON CA VOICE sử dụng giọng nữ tổng hợp mang phong cách cô giáo mầm non
            Việt Nam dịu dàng, không tự ý mô phỏng giọng cá nhân cô Nguyễn Thị Thùy Nhung trừ khi cô
            tải lên bản ghi âm thật trong Góc học liệu.
          </p>
        </section>

        {/* ============================================================
            PHẦN 2: TÙY CHỈNH HIỂN THỊ & HÒA NHẬP CHO TỪNG BÉ
           ============================================================ */}
        <section className="space-y-2.5">
          <h3 className="font-display font-bold text-base text-[#1E293B] flex items-center gap-2">
            <Accessibility className="w-4 h-4 text-[#15803D]" />
            Tùy chỉnh hiển thị thân thiện cho từng bé
          </h3>

          {(
            [
              {
                key: 'largeVisuals',
                title: 'Tăng kích thước hình ảnh và chữ',
                desc: 'Phóng lớn các nút chọn và minh họa giúp bé dễ quan sát, dễ chạm.',
              },
              {
                key: 'fewerOptions',
                title: 'Giảm số lượng lựa chọn mỗi câu',
                desc: 'Ưu tiên hiển thị 2 lựa chọn rõ ràng để bé tập trung thoải mái hơn.',
              },
              {
                key: 'reduceMotion',
                title: 'Giảm hiệu ứng chuyển động',
                desc: 'Tạm dừng mây trôi, bướm bay và các chuyển động trang trí.',
              },
              {
                key: 'iconPriorityMode',
                title: 'Ưu tiên biểu tượng trực quan',
                desc: 'Thu gọn chữ dài trên màn hình của bé, nổi bật hình minh họa lớn.',
              },
              {
                key: 'tapInsteadOfDragHint',
                title: 'Hỗ trợ chạm chọn thay thao tác kéo thả',
                desc: 'Mọi trò chơi kéo thả đều cho phép chạm chọn nhẹ nhàng không cần giữ kéo.',
              },
            ] as const
          ).map((item) => {
            const active = Boolean(settings[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggle(item.key)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                  active
                    ? 'bg-[#F0FDF4] border-[#86EFAC]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                <div>
                  <div className="font-bold text-[#1E293B] text-sm sm:text-base">{item.title}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">{item.desc}</div>
                </div>
                <span
                  className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                    active ? 'bg-[#16A34A] justify-end' : 'bg-[#CBD5E1] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                </span>
              </button>
            );
          })}
        </section>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-[#328A80] hover:bg-[#206B60] text-white font-display font-bold text-base transition-colors cursor-pointer"
          >
            Lưu và tiếp tục
          </button>
        </div>
      </div>
    </div>
  );
};
