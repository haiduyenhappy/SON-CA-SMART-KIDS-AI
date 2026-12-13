import React, { useMemo, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface AdultGateModalProps {
  open: boolean;
  targetName: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const AdultGateModal: React.FC<AdultGateModalProps> = ({
  open,
  targetName,
  onSuccess,
  onClose,
}) => {
  const challenge = useMemo(() => {
    const a = 11 + Math.floor(Math.random() * 8);
    const b = 5 + Math.floor(Math.random() * 8);
    return { a, b, answer: a + b };
  }, [open]);

  const [input, setInput] = useState('');
  const [helperMsg, setHelperMsg] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(input.trim()) === challenge.answer) {
      setInput('');
      setHelperMsg('');
      onSuccess();
    } else {
      setHelperMsg('Kết quả chưa khớp rồi, người lớn thử nhập lại nhé!');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adult-gate-title"
    >
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl max-w-md w-full p-6 animate-bloom">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 id="adult-gate-title" className="text-xl font-bold text-[#1E293B]">
                Khu vực dành cho người lớn
              </h2>
              <p className="text-sm text-[#64748B]">Mở khu vực {targetName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] flex items-center justify-center cursor-pointer"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#475569] mb-4 leading-relaxed">
          Để giữ không gian vui chơi an toàn cho bé, mời cô giáo hoặc ba mẹ giải phép tính nhỏ sau để vào <strong>{targetName}</strong>:
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 text-center">
            <span className="text-2xl font-display font-bold text-[#92400E] tabular-nums">
              {challenge.a} + {challenge.b} = ?
            </span>
          </div>

          <input
            type="number"
            inputMode="numeric"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHelperMsg('');
            }}
            placeholder="Nhập kết quả..."
            autoFocus
            className="w-full px-4 py-3 text-lg font-bold text-center rounded-2xl border-2 border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none tabular-nums"
          />

          {helperMsg && (
            <p className="text-sm font-semibold text-[#B45309] text-center">{helperMsg}</p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-2xl border border-[#CBD5E1] text-[#475569] font-bold hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              Quay lại cùng bé
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold transition-colors cursor-pointer"
            >
              Mở khu vực
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
