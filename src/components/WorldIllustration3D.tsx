import React, { useId, useState } from 'react';
import type { WorldMeta } from '../types/app';

interface WorldIllustration3DProps {
  world: WorldMeta;
  className?: string;
  reduceMotion?: boolean;
}

/**
 * Renders each of the 12 learning worlds with either bespoke 3D Pixar-style diorama artwork
 * or a richly shaded multi-layer volumetric 3D SVG miniature diorama (with automatic fallback
 * so no image frame can ever break).
 */
export const WorldIllustration3D: React.FC<WorldIllustration3DProps> = ({
  world,
  className = 'h-40 sm:h-44',
  reduceMotion = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, '');

  if (world.bannerImage && !imgFailed) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl ${world.bgSoft} ${className}`}
      >
        <img
          src={world.bannerImage}
          alt={`${world.name} – ${world.symbolName}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Subtle 3D specular gloss edge */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/45"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 32%, rgba(15,23,42,0.12) 100%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl ${world.bgSoft} ${className} flex items-center justify-center`}
    >
      <CustomWorldDioramaSvg world={world} uid={uid} reduceMotion={reduceMotion} />
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/55" />
    </div>
  );
};

const CustomWorldDioramaSvg: React.FC<{
  world: WorldMeta;
  uid: string;
  reduceMotion: boolean;
}> = ({ world, uid, reduceMotion }) => {
  const floatCls = reduceMotion ? '' : 'animate-float-slow';

  switch (world.id) {
    // World 3: Mê cung Tư duy — 3D Rainbow Maze Courtyard
    case 3:
      return (
        <svg viewBox="0 0 320 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`sky3-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="65%" stopColor="#F5F3FF" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
            <linearGradient id={`hedge-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <radialGradient id={`star3-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <rect width="320" height="220" fill={`url(#sky3-${uid})`} />
          {/* Soft Clouds */}
          <g fill="#FFFFFF" opacity="0.88" className={reduceMotion ? '' : 'animate-drift-cloud'}>
            <ellipse cx="62" cy="46" rx="34" ry="15" />
            <circle cx="54" cy="38" r="15" />
            <ellipse cx="262" cy="44" rx="30" ry="13" />
            <circle cx="256" cy="36" r="13" />
          </g>
          {/* 3D Rainbow Arch */}
          <g fill="none" strokeLinecap="round">
            <path d="M55 152 A105 105 0 0 1 265 152" stroke="#FB7185" strokeWidth="14" />
            <path d="M68 152 A92 92 0 0 1 252 152" stroke="#FBBF24" strokeWidth="13" />
            <path d="M81 152 A79 79 0 0 1 239 152" stroke="#4ADE80" strokeWidth="13" />
            <path d="M94 152 A66 66 0 0 1 226 152" stroke="#38BDF8" strokeWidth="12" />
            <path d="M106 152 A54 54 0 0 1 214 152" stroke="#A855F7" strokeWidth="11" />
          </g>
          {/* 3D Meadow Floor */}
          <ellipse cx="160" cy="202" rx="185" ry="64" fill="#86EFAC" />
          {/* Isometric 3D Hedge Maze Blocks */}
          <g>
            <rect x="74" y="138" width="172" height="58" rx="18" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="4" />
            <rect x="88" y="148" width="54" height="14" rx="7" fill={`url(#hedge-${uid})`} />
            <rect x="176" y="148" width="56" height="14" rx="7" fill={`url(#hedge-${uid})`} />
            <rect x="116" y="172" width="88" height="14" rx="7" fill={`url(#hedge-${uid})`} />
            {/* Glowing Stepping Dots */}
            <circle cx="158" cy="155" r="6" fill="#C084FC" />
            <circle cx="104" cy="178" r="6" fill="#38BDF8" />
            <circle cx="216" cy="178" r="6" fill="#FB7185" />
          </g>
          {/* Floating Golden Puzzle Star */}
          <g className={floatCls}>
            <circle cx="160" cy="96" r="22" fill="#FFFFFF" opacity="0.92" />
            <path
              d="M160 80 L164.5 90 L175 91.5 L167.5 98.5 L169.5 109 L160 103.5 L150.5 109 L152.5 98.5 L145 91.5 L155.5 90 Z"
              fill={`url(#star3-${uid})`}
            />
          </g>
        </svg>
      );

    // World 5: Bách khoa của bé — 3D Pastel Globe & Exploration Sky
    case 5:
      return (
        <svg viewBox="0 0 320 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`sky5-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="70%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#CFFAFE" />
            </linearGradient>
            <radialGradient id={`ocean-${uid}`} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0E7490" />
            </radialGradient>
            <linearGradient id={`wood-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill={`url(#sky5-${uid})`} />
          {/* Sun & Moon */}
          <circle cx="52" cy="48" r="22" fill="#FDE047" />
          <circle cx="52" cy="48" r="28" fill="#FEF08A" opacity="0.35" />
          <path d="M266 36 A16 16 0 1 0 282 58 A12 12 0 1 1 266 36 Z" fill="#FBBF24" />
          {/* Wooden Globe Stand */}
          <ellipse cx="160" cy="198" rx="46" ry="11" fill={`url(#wood-${uid})`} />
          <rect x="152" y="168" width="16" height="28" rx="6" fill={`url(#wood-${uid})`} />
          <path d="M116 58 A68 68 0 0 0 204 166" fill="none" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
          {/* 3D Earth Sphere */}
          <g className={floatCls}>
            <circle cx="160" cy="110" r="56" fill={`url(#ocean-${uid})`} />
            {/* Cute Rounded Continents */}
            <path d="M126 84 Q148 70 164 88 Q172 104 152 114 Q130 116 122 100 Z" fill="#4ADE80" />
            <path d="M174 96 Q196 86 206 106 Q204 128 184 134 Q168 124 174 96 Z" fill="#22C55E" />
            <path d="M138 132 Q158 126 166 144 Q152 156 136 146 Z" fill="#86EFAC" />
            {/* Glossy 3D Sphere Highlight */}
            <ellipse cx="139" cy="84" rx="18" ry="11" transform="rotate(-26 139 84)" fill="#FFFFFF" opacity="0.4" />
            {/* Tiny Orbiting Cloud & Paper Plane */}
            <ellipse cx="212" cy="84" rx="18" ry="8" fill="#FFFFFF" opacity="0.92" />
            <ellipse cx="106" cy="130" rx="16" ry="7" fill="#FFFFFF" opacity="0.9" />
          </g>
        </svg>
      );

    // World 8: Khu vườn Trí nhớ — 3D Glowing Memory Tree & Flip Cards
    case 8:
      return (
        <svg viewBox="0 0 320 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`sky8-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ECFCCB" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
            <radialGradient id={`canopy-${uid}`} cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#BEF264" />
              <stop offset="65%" stopColor="#65A30D" />
              <stop offset="100%" stopColor="#3F6212" />
            </radialGradient>
            <linearGradient id={`pot-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill={`url(#sky8-${uid})`} />
          <ellipse cx="160" cy="204" rx="165" ry="44" fill="#BBF7D0" />
          {/* Clay Flower Pot */}
          <path d="M126 156 L194 156 L184 198 L136 198 Z" fill={`url(#pot-${uid})`} />
          <rect x="118" y="146" width="84" height="16" rx="8" fill="#FDBA74" />
          {/* Tree Trunk */}
          <path d="M150 150 Q154 124 148 106 L172 106 Q166 124 170 150 Z" fill="#92400E" />
          {/* 3D Puffy Canopy */}
          <circle cx="128" cy="96" r="34" fill={`url(#canopy-${uid})`} />
          <circle cx="192" cy="96" r="34" fill={`url(#canopy-${uid})`} />
          <circle cx="160" cy="70" r="42" fill={`url(#canopy-${uid})`} />
          {/* Floating 3D Memory Flip Cards */}
          <g className={floatCls}>
            <g transform="rotate(-12 68 88)">
              <rect x="46" y="64" width="42" height="50" rx="12" fill="#FFFFFF" stroke="#84CC16" strokeWidth="3.5" />
              <circle cx="67" cy="89" r="11" fill="#FDE047" />
            </g>
            <g transform="rotate(12 252 86)">
              <rect x="230" y="62" width="42" height="50" rx="12" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="3.5" />
              <circle cx="251" cy="87" r="11" fill="#FB7185" />
            </g>
            {/* Glowing Flowers on Tree */}
            <circle cx="144" cy="76" r="9" fill="#FEF08A" />
            <circle cx="178" cy="82" r="8" fill="#FDA4AF" />
            <circle cx="160" cy="56" r="7" fill="#BAE6FD" />
          </g>
        </svg>
      );

    // World 9: Bé vui cùng Tiếng Anh — 3D Rainbow Hot-Air Balloon
    case 9:
      return (
        <svg viewBox="0 0 320 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`sky9-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="70%" stopColor="#DBEAFE" />
              <stop offset="100%" stopColor="#FEF9C3" />
            </linearGradient>
            <radialGradient id={`balloon-${uid}`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.22" />
            </radialGradient>
          </defs>
          <rect width="320" height="220" fill={`url(#sky9-${uid})`} />
          {/* Fluffy Clouds */}
          <g fill="#FFFFFF" opacity="0.92" className={reduceMotion ? '' : 'animate-drift-cloud'}>
            <ellipse cx="64" cy="72" rx="38" ry="16" />
            <circle cx="58" cy="62" r="16" />
            <ellipse cx="264" cy="90" rx="34" ry="14" />
            <circle cx="254" cy="80" r="14" />
          </g>
          {/* Pastel Hills */}
          <ellipse cx="90" cy="218" rx="120" ry="44" fill="#86EFAC" />
          <ellipse cx="250" cy="218" rx="125" ry="48" fill="#4ADE80" />
          {/* 3D Hot-Air Balloon */}
          <g className={floatCls}>
            <ellipse cx="160" cy="88" rx="48" ry="54" fill="#3B82F6" />
            <path d="M160 34 C132 42 126 112 146 138 L174 138 C194 112 188 42 160 34 Z" fill="#FBBF24" />
            <path d="M160 34 C146 46 144 112 154 138 L166 138 C176 112 174 46 160 34 Z" fill="#FB7185" />
            <ellipse cx="160" cy="88" rx="48" ry="54" fill={`url(#balloon-${uid})`} />
            {/* Ropes & Cozy Wicker Basket */}
            <line x1="145" y1="138" x2="148" y2="156" stroke="#92400E" strokeWidth="2.5" />
            <line x1="175" y1="138" x2="172" y2="156" stroke="#92400E" strokeWidth="2.5" />
            <rect x="142" y="156" width="36" height="24" rx="7" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
            {/* Friendly Hello Speech Bubble */}
            <rect x="210" y="34" width="66" height="30" rx="15" fill="#FFFFFF" />
            <text x="243" y="54" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2563EB" fontFamily='"Baloo 2", "Nunito", Arial, sans-serif'>
              Hello!
            </text>
          </g>
        </svg>
      );

    // World 11: Hành trang vào lớp Một — 3D Preschool Backpack & Pencils
    case 11:
      return (
        <svg viewBox="0 0 320 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`sky11-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FCE7F3" />
              <stop offset="100%" stopColor="#FFF7ED" />
            </linearGradient>
            <linearGradient id={`bag-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill={`url(#sky11-${uid})`} />
          <ellipse cx="160" cy="196" rx="130" ry="22" fill="#FBCFE8" opacity="0.7" />
          {/* Colorful Pencils & Notebook */}
          <g transform="rotate(-14 82 130)">
            <rect x="70" y="78" width="16" height="92" rx="6" fill="#FACC15" />
            <polygon points="70,78 86,78 78,60" fill="#FDE68A" />
            <polygon points="75,67 81,67 78,60" fill="#1E293B" />
          </g>
          <g transform="rotate(14 238 130)">
            <rect x="230" y="84" width="16" height="86" rx="6" fill="#38BDF8" />
            <polygon points="230,84 246,84 238,66" fill="#FDE68A" />
            <polygon points="235,73 241,73 238,66" fill="#0369A1" />
          </g>
          {/* 3D Cute Backpack */}
          <g className={floatCls}>
            {/* Handle */}
            <path d="M138 56 Q160 32 182 56" fill="none" stroke="#BE185D" strokeWidth="9" strokeLinecap="round" />
            {/* Main Bag Body */}
            <rect x="106" y="54" width="108" height="126" rx="34" fill={`url(#bag-${uid})`} />
            {/* Specular highlight */}
            <ellipse cx="136" cy="76" rx="22" ry="8" fill="#FFFFFF" opacity="0.32" />
            {/* Top Flap */}
            <path d="M106 84 Q160 112 214 84 L214 78 Q214 54 190 54 L130 54 Q106 54 106 78 Z" fill="#F9A8D4" />
            {/* Front Pocket */}
            <rect x="122" y="116" width="76" height="48" rx="18" fill="#FEF08A" stroke="#F59E0B" strokeWidth="3" />
            {/* Smiling Star Badge */}
            <path
              d="M160 124 L164 133 L174 134 L166.5 140.5 L168.5 150 L160 145 L151.5 150 L153.5 140.5 L146 134 L156 133 Z"
              fill="#F59E0B"
            />
            {/* Golden Clasps */}
            <rect x="132" y="90" width="12" height="18" rx="5" fill="#FDE047" />
            <rect x="176" y="90" width="12" height="18" rx="5" fill="#FDE047" />
          </g>
        </svg>
      );

    // Fallback for any world if an image fails to load
    default:
      return (
        <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
          <div className="w-20 h-20 rounded-3xl bg-white/90 shadow-md flex items-center justify-center text-5xl">
            {world.emoji}
          </div>
          <span className="font-display font-bold text-sm text-[#334155]">
            {world.symbolName}
          </span>
        </div>
      );
  }
};
