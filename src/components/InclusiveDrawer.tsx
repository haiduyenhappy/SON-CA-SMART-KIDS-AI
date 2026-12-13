import React from 'react';
import { Accessibility, Volume2, VolumeX, X } from 'lucide-react';
import type { InclusiveSettings } from '../types/app';
import { speakText, stopSpeaking } from '../utils/audio';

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
  if (!open) return null;

  const toggle = (key: keyof InclusiveSettings) => {
    const val = settings[key];
    if (typeof val === 'boolean') {
      if (key === 'soundEnabled' && val) {
        stopSpeaking();
      }
      onChange({ ...settings, [key]: !val });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inclusive-title"
    >
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
              <Accessibility className="w-6 h-6" />
            </div>
            <div>
              <h2 id="inclusive-title" className="text-xl font-bold text-[#1E293B]">
                Tùy chỉnh thân thiện cho từng bé
              </h2>
              <p className="text-sm text-[#64748B]">
                Giúp mọi bạn nhỏ đều thoải mái khám phá theo nhịp riêng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] flex items-center justify-center cursor-pointer"
            aria-label="Đóng tùy chỉnh"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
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
              {
                key: 'soundEnabled',
                title: 'Bật giọng đọc hướng dẫn',
                desc: 'Chim Sơn Ca đọc lời hướng dẫn và động viên bằng giọng tiếng Việt nhẹ nhàng.',
              },
              {
                key: 'musicEffectsEnabled',
                title: 'Bật âm thanh phản hồi nhẹ nhàng',
                desc: 'Tiếng chuông nhỏ dịu tai khi bé chạm hình hoặc hoàn thành hoạt động.',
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

          {/* Speech rate selector with instant clear voice preview */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-[#1E293B] text-sm sm:text-base">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#0284C7]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#94A3B8]" />
                )}
                Tốc độ giọng đọc của Chim Sơn Ca
              </div>
              {settings.soundEnabled && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Xin chào bạn nhỏ! Giọng đọc của Sơn Ca thật rõ ràng và dịu dàng phải không nào?',
                      {
                        enabled: true,
                        rate: settings.speechRate,
                        tone: 'greeting',
                      }
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  Nghe thử giọng
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Chậm dịu', rate: 0.76 },
                { label: 'Vừa phải', rate: 0.92 },
                { label: 'Nhanh nhẹ', rate: 1.06 },
              ].map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => onChange({ ...settings, speechRate: opt.rate })}
                  className={`py-2.5 px-3 rounded-xl font-bold text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    Math.abs(settings.speechRate - opt.rate) < 0.05
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold transition-colors cursor-pointer"
          >
            Lưu và tiếp tục
          </button>
        </div>
      </div>
    </div>
  );
};
