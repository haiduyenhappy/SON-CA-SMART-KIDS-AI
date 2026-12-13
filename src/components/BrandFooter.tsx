import React from 'react';
import { Heart } from 'lucide-react';
import type { BrandProfile } from '../types/app';
import { SonCaLogo } from './SonCaLogo';

interface BrandFooterProps {
  brand: BrandProfile;
  onOpenAbout?: () => void;
  compact?: boolean;
}

export const BrandFooter: React.FC<BrandFooterProps> = ({
  brand,
  onOpenAbout,
  compact = false,
}) => {
  if (compact) {
    return (
      <footer className="text-center text-xs font-semibold text-[#64748B] pt-4 pb-6 border-t border-[#E5DFD2] space-y-1">
        <p className="font-bold text-[#256F67]">
          {brand.appName} · {brand.tagline}
        </p>
        <p>
          Ý tưởng và thiết kế sư phạm: {brand.authorShortName}. · {brand.schoolName}. · {brand.locality}.
        </p>
        <p>© {brand.year} – {brand.authorShortName}.</p>
      </footer>
    );
  }

  return (
    <footer className="mt-8 pt-6 pb-8 border-t border-[#E5DFD2] bg-white/65 rounded-[28px] px-5 sm:px-8 no-print">
      <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-5 text-center md:text-left">
        <div className="flex flex-col sm:flex-row items-center gap-3.5">
          <SonCaLogo size="md" customLogoDataUrl={brand.customLogoDataUrl} />
          <div className="space-y-0.5">
            <p className="font-display font-bold text-base sm:text-lg text-[#21635B]">
              {brand.appName}
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#328A80]">
              {brand.tagline}
            </p>
            <p className="text-xs font-semibold text-[#64748B]">
              {brand.philosophy}
            </p>
          </div>
        </div>

        <div className="space-y-1 text-xs sm:text-sm font-semibold text-[#475569] md:text-right">
          <p className="font-bold text-[#1E293B]">
            Ý tưởng và thiết kế sư phạm: {brand.authorShortName}.
          </p>
          <p>{brand.schoolName}.</p>
          <p>{brand.locality}.</p>
          <p className="text-xs font-bold text-[#256F67] pt-0.5">
            © {brand.year} – {brand.authorShortName}.
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#EFE7D8] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold text-[#64748B]">
        <span>
          Hành trình và học liệu được lưu riêng tư ngay trên thiết bị · Không quảng cáo · Tôn trọng nhịp phát triển tự nhiên của từng bé
        </span>
        {onOpenAbout && (
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1.5 text-[#256F67] hover:text-[#1B534D] font-bold cursor-pointer whitespace-nowrap"
          >
            <Heart className="w-3.5 h-3.5 text-[#D6748E]" />
            Về người gieo mầm tri thức
          </button>
        )}
      </div>
    </footer>
  );
};
