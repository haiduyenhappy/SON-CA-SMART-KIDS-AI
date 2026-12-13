import React, { useId } from 'react';
import { Volume2 } from 'lucide-react';
import type { BrandProfile } from '../types/app';

interface TeacherCompanionProps {
  brand: BrandProfile;
  message?: string;
  contextLabel?: string;
  onSpeak?: () => void;
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  className?: string;
}

/**
 * Nhân vật Cô Nhung đồng hành cùng bé.
 * - Nếu cô giáo tải ảnh chân dung thật trong Góc học liệu của cô Nhung: hiển thị ảnh thật của cô.
 * - Nếu chưa tải ảnh: hiển thị nhân vật cô giáo minh họa 3D dịu dàng và ghi rõ "Hình minh họa cô giáo",
 *   tuyệt đối không giả mạo hay tuyên bố là ảnh thật của cô.
 */
export const TeacherCompanion: React.FC<TeacherCompanionProps> = ({
  brand,
  message,
  contextLabel = 'Cô Nhung đồng hành cùng bé',
  onSpeak,
  size = 'md',
  compact = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const hasRealPhoto = Boolean(brand.teacherPortraitDataUrl);

  const dim =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : 'w-16 h-16 sm:w-20 sm:h-20';

  const avatarVisual = hasRealPhoto ? (
    <img
      src={brand.teacherPortraitDataUrl}
      alt={brand.authorTitleName}
      className={`${dim} rounded-[24px] object-cover border-[3px] border-white shadow-[0_8px_18px_-6px_rgba(50,138,128,0.28)] shrink-0`}
    />
  ) : (
    <div
      className={`${dim} rounded-[24px] bg-gradient-to-b from-[#FCE7EE] via-[#FFF5E1] to-[#E2F4F1] border-[3px] border-white shadow-[0_8px_18px_-6px_rgba(50,138,128,0.24)] flex items-center justify-center shrink-0 overflow-hidden`}
      aria-label="Hình minh họa cô giáo mầm non dịu dàng"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id={`tc-skin-${uid}`} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF0E5" />
            <stop offset="100%" stopColor="#F8D2BA" />
          </radialGradient>
          <linearGradient id={`tc-dress-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4BB3A7" />
            <stop offset="100%" stopColor="#328A80" />
          </linearGradient>
        </defs>
        {/* Tóc búi dịu dàng */}
        <circle cx="60" cy="30" r="14" fill="#4A3728" />
        <path d="M34 54 C34 30 86 30 86 54 L86 72 C76 66 44 66 34 72 Z" fill="#4A3728" />
        {/* Kẹp hoa nhỏ màu vàng tri thức */}
        <circle cx="77" cy="36" r="4.5" fill="#F5C76B" />
        <circle cx="77" cy="36" r="2" fill="#FFF5E1" />
        {/* Áo dài/áo cô giáo màu xanh Sơn Ca */}
        <path d="M28 118 C30 92 43 82 60 82 C77 82 90 92 92 118 Z" fill={`url(#tc-dress-${uid})`} />
        {/* Cổ áo kem ấm áp */}
        <path d="M51 82 Q60 91 69 82" fill="none" stroke="#FFF5E1" strokeWidth="3.5" strokeLinecap="round" />
        {/* Khuôn mặt thân thiện */}
        <ellipse cx="60" cy="56" rx="22" ry="23" fill={`url(#tc-skin-${uid})`} />
        {/* Tóc mái mềm */}
        <path d="M38 50 Q50 38 64 43 Q74 46 82 52 C80 36 40 36 38 50 Z" fill="#4A3728" />
        {/* Đôi mắt hiền từ */}
        <circle cx="51" cy="56" r="3.1" fill="#1E293B" />
        <circle cx="50" cy="55" r="1.1" fill="#FFFFFF" />
        <circle cx="69" cy="56" r="3.1" fill="#1E293B" />
        <circle cx="68" cy="55" r="1.1" fill="#FFFFFF" />
        {/* Má hồng dịu */}
        <ellipse cx="44" cy="63" rx="4.5" ry="2.8" fill="#F4B6C5" opacity="0.8" />
        <ellipse cx="76" cy="63" rx="4.5" ry="2.8" fill="#F4B6C5" opacity="0.8" />
        {/* Nụ cười ấm áp */}
        <path d="M53 66 Q60 73 67 66" fill="none" stroke="#B4535E" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </div>
  );

  if (compact && !message) {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        {avatarVisual}
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-display font-bold text-[#256F67] truncate">
            {brand.authorTitleName}
          </p>
          <p className="text-[11px] font-semibold text-[#64748B]">
            {hasRealPhoto ? brand.schoolName : 'Hình minh họa cô giáo đồng hành'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col sm:flex-row items-center gap-3.5 bg-[#FFF9EC]/95 border-2 border-[#F5C76B]/55 rounded-3xl p-3.5 sm:p-4 ${className}`}
    >
      {avatarVisual}
      <div className="flex-1 min-w-0 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 mb-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="text-xs sm:text-sm font-display font-bold text-[#256F67]">
              {contextLabel}
            </span>
            {!hasRealPhoto && (
              <span className="text-[11px] font-semibold text-[#64748B]">
                (Hình minh họa cô giáo)
              </span>
            )}
          </div>
          {onSpeak && (
            <button
              type="button"
              onClick={onSpeak}
              className="toy-btn-soft inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl text-[#256F67] whitespace-nowrap cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#328A80]" />
              Nghe lời nhắn
            </button>
          )}
        </div>
        {message && (
          <p className="text-sm font-bold text-[#1E293B] leading-relaxed">{message}</p>
        )}
      </div>
    </div>
  );
};
