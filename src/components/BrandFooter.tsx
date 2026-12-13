import React from 'react';
import type { BrandProfile } from '../types/app';

interface BrandFooterProps {
  brand: BrandProfile;
  onOpenAbout?: () => void;
  compact?: boolean;
  className?: string;
}

/**
 * Chân trang thương hiệu siêu tinh gọn, trang nhã (3 dòng căn giữa, đường phân cách mảnh).
 * Không lặp lại logo lớn, không tạo khung hộp trắng nặng nề.
 */
export const BrandFooter: React.FC<BrandFooterProps> = ({
  brand,
  onOpenAbout,
  compact = false,
  className = '',
}) => {
  if (compact) {
    return (
      <footer
        className={`text-center text-xs font-bold text-[#206B60] py-2.5 border-t border-[#206B60]/12 bg-white/70 ${className}`}
      >
        {brand.appName} – {brand.authorTitleName}
      </footer>
    );
  }

  const localityParts = brand.locality
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const schoolLine = [brand.schoolName, ...localityParts].join(' • ');

  return (
    <footer
      className={`w-full font-sans border-t border-[#206B60]/15 pt-2.5 pb-1.5 px-3 text-center no-print ${className}`}
    >
      <div className="max-w-4xl mx-auto space-y-0.5 leading-relaxed">
        <p className="text-[12px] sm:text-[13px] font-medium text-[#334155]">
          Ý tưởng và thiết kế sư phạm:{' '}
          {onOpenAbout ? (
            <button
              type="button"
              onClick={onOpenAbout}
              className="font-bold text-[#206B60] hover:text-[#328A80] underline decoration-[#F5C76B]/80 decoration-2 underline-offset-2 transition-colors cursor-pointer"
              title="Xem trang Người gieo mầm tri thức"
            >
              {brand.authorShortName}
            </button>
          ) : (
            <span className="font-bold text-[#206B60]">{brand.authorShortName}</span>
          )}
        </p>

        <p className="text-[12px] sm:text-[13px] font-medium text-[#475569]">
          {schoolLine}
        </p>

        <p className="text-[12px] sm:text-[13px] font-semibold text-[#64748B]">
          © {brand.year} – {brand.appName}
        </p>
      </div>
    </footer>
  );
};
