import React, { useId } from 'react';

interface SonCaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero' | 'xl';
  customLogoDataUrl?: string;
  className?: string;
  title?: string;
}

const SIZE_MAP = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  hero: 'w-[76px] h-[76px] sm:w-[86px] sm:h-[86px] lg:w-[92px] lg:h-[92px]',
  xl: 'w-28 h-28',
} as const;

/**
 * Biểu trưng nhận diện riêng của SON CA SMART KIDS AI (SVG nền trong suốt, sắc nét mọi kích thước).
 * Kết hợp 4 hình tượng sư phạm: Chim Sơn Ca – Cuốn sách mở – Ngôi sao tri thức – Mầm cây trưởng thành.
 */
export const SonCaLogo: React.FC<SonCaLogoProps> = ({
  size = 'md',
  customLogoDataUrl,
  className = '',
  title = 'Biểu trưng SON CA SMART KIDS AI',
}) => {
  const uid = useId().replace(/:/g, '');

  if (customLogoDataUrl) {
    return (
      <img
        src={customLogoDataUrl}
        alt={title}
        className={`${SIZE_MAP[size]} object-contain rounded-2xl shrink-0 ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={`sc-teal-${uid}`} x1="18" y1="16" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#46AFA2" />
          <stop offset="100%" stopColor="#26736A" />
        </linearGradient>
        <linearGradient id={`sc-gold-${uid}`} x1="34" y1="22" x2="88" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5D1" />
          <stop offset="55%" stopColor="#F5C76B" />
          <stop offset="100%" stopColor="#E6A942" />
        </linearGradient>
        <linearGradient id={`sc-leaf-${uid}`} x1="50" y1="74" x2="72" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#328A80" />
        </linearGradient>
        <linearGradient id={`sc-page-${uid}`} x1="22" y1="72" x2="98" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFF5E1" />
        </linearGradient>
      </defs>

      {/* Vòng hào quang mềm nền trong suốt */}
      <circle
        cx="60"
        cy="60"
        r="52"
        fill="#FFF5E1"
        fillOpacity="0.88"
        stroke={`url(#sc-teal-${uid})`}
        strokeWidth="4.5"
      />
      <circle
        cx="60"
        cy="60"
        r="45"
        stroke="#F5C76B"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeOpacity="0.7"
      />

      {/* Ngôi sao tiềm năng trên đỉnh */}
      <path
        d="M60 13 L63.3 20.2 L71.2 21.1 L65.3 26.4 L66.9 34.2 L60 30.2 L53.1 34.2 L54.7 26.4 L48.8 21.1 L56.7 20.2 Z"
        fill="#F5C76B"
        stroke="#D4952E"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="84" cy="28" r="2.8" fill="#F4B6C5" />
      <circle cx="36" cy="29" r="2.5" fill="#B9A6E5" />

      {/* Chim Sơn Ca vui tươi bay lên từ trang sách tri thức */}
      <g>
        {/* Cánh sau giang nhẹ */}
        <path
          d="M52 54 C37 44 26 48 27 59 C28 67 41 69 53 64 Z"
          fill="#F5C76B"
          stroke="#D4952E"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Thân chim Sơn Ca vàng kem bo tròn */}
        <ellipse
          cx="61"
          cy="58"
          rx="18"
          ry="14.5"
          fill={`url(#sc-gold-${uid})`}
          stroke="#D4952E"
          strokeWidth="1.8"
        />
        {/* Bụng kem ấm áp */}
        <ellipse cx="64" cy="61" rx="11" ry="8.5" fill="#FFFDF5" opacity="0.85" />
        {/* Đầu chim Sơn Ca & chỏm lông nhỏ */}
        <circle
          cx="73"
          cy="47"
          r="11.5"
          fill={`url(#sc-gold-${uid})`}
          stroke="#D4952E"
          strokeWidth="1.8"
        />
        <path
          d="M69 36 C71 31 76 31 77 36"
          stroke="#D4952E"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="#F5C76B"
        />
        {/* Khăn quàng Xanh Sơn Ca đặc trưng */}
        <path
          d="M61 55 Q72 60 82 55 C83 59 80 62 75 63 Q68 64 62 61 Z"
          fill={`url(#sc-teal-${uid})`}
        />
        <path d="M62 59 L55 67 L61 69 L67 62 Z" fill="#328A80" />
        {/* Cánh trước bo tròn */}
        <path
          d="M56 56 C46 53 41 60 45 66 C49 71 60 68 64 62 Z"
          fill="#FCE09B"
          stroke="#D4952E"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Mắt long lanh & má hồng yêu thương */}
        <circle cx="77" cy="45.5" r="2.7" fill="#1E293B" />
        <circle cx="76.2" cy="44.7" r="1" fill="#FFFFFF" />
        <ellipse cx="73" cy="50" rx="3" ry="1.9" fill="#F4B6C5" />
        {/* Mỏ cam nhỏ xinh */}
        <path
          d="M84 46.5 L92 49 L84 51.5 Z"
          fill="#F59E0B"
          stroke="#C26A0B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>

      {/* Cuốn sách mở tượng trưng cho tri thức */}
      <g>
        <path
          d="M24 79 C36 73 49 74 60 82 C71 74 84 73 96 79 L93 97 C82 91 70 92 60 99 C50 92 38 91 27 97 Z"
          fill={`url(#sc-page-${uid})`}
          stroke={`url(#sc-teal-${uid})`}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M60 82 L60 99" stroke="#328A80" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M34 83 Q45 81 53 85" stroke="#B9A6E5" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M67 85 Q75 81 86 83" stroke="#F4B6C5" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* Mầm cây xanh vươn lên giữa trang sách tượng trưng cho sự trưởng thành */}
      <g>
        <path d="M60 82 L60 72" stroke="#26736A" strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M60 75 C53 72 49 67 52 63 C57 62 61 67 60 75 Z"
          fill={`url(#sc-leaf-${uid})`}
        />
        <path
          d="M60 74 C67 71 71 66 68 62 C63 61 59 66 60 74 Z"
          fill={`url(#sc-leaf-${uid})`}
        />
      </g>
    </svg>
  );
};
