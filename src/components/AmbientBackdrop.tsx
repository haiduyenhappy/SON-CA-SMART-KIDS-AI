import React from 'react';

interface AmbientBackdropProps {
  reduceMotion?: boolean;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ reduceMotion = false }) => {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10 select-none no-print"
      aria-hidden="true"
    >
      {/* Soft warm sunlight sky glow */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[1120px] h-[520px] rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(254, 240, 138, 0.48) 0%, rgba(186, 230, 253, 0.32) 45%, rgba(255, 253, 247, 0) 75%)',
        }}
      />

      {/* Softly Twinkling Golden Storybook Stars (slow gentle glow, never fast flashing) */}
      <svg
        viewBox="0 0 1200 260"
        className="absolute top-12 inset-x-0 w-full h-44 opacity-70"
        preserveAspectRatio="xMidYMin slice"
      >
        <g className={reduceMotion ? '' : 'animate-twinkle'} style={{ transformOrigin: '185px 72px' }}>
          <path
            d="M185 58 L188 68 L198 71 L188 74 L185 84 L182 74 L172 71 L182 68 Z"
            fill="#FACC15"
            opacity="0.72"
          />
        </g>
        <g
          className={reduceMotion ? '' : 'animate-twinkle'}
          style={reduceMotion ? undefined : { animationDelay: '1.6s', transformOrigin: '590px 44px' }}
        >
          <path
            d="M590 33 L592.5 41 L600 43.5 L592.5 46 L590 54 L587.5 46 L580 43.5 L587.5 41 Z"
            fill="#F59E0B"
            opacity="0.6"
          />
        </g>
        <g
          className={reduceMotion ? '' : 'animate-twinkle'}
          style={reduceMotion ? undefined : { animationDelay: '2.9s', transformOrigin: '990px 78px' }}
        >
          <path
            d="M990 64 L993 74 L1003 77 L993 80 L990 90 L987 80 L977 77 L987 74 Z"
            fill="#FACC15"
            opacity="0.68"
          />
        </g>
        <circle cx="340" cy="56" r="4" fill="#FDE047" opacity="0.65" />
        <circle cx="845" cy="48" r="3.5" fill="#7DD3FC" opacity="0.75" />
      </svg>

      {/* Soft 3D Clay Clouds Drifting Gently */}
      <svg
        viewBox="0 0 240 110"
        className={`absolute top-16 left-[3%] w-36 sm:w-48 opacity-78 ${
          reduceMotion ? '' : 'animate-drift-cloud'
        }`}
      >
        <defs>
          <radialGradient id="cloudClayA" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </radialGradient>
        </defs>
        <g fill="url(#cloudClayA)">
          <ellipse cx="120" cy="74" rx="88" ry="26" />
          <circle cx="78" cy="56" r="32" />
          <circle cx="124" cy="44" r="38" />
          <circle cx="164" cy="60" r="26" />
        </g>
      </svg>

      <svg
        viewBox="0 0 240 110"
        className={`absolute top-24 right-[4%] w-40 sm:w-56 opacity-74 ${
          reduceMotion ? '' : 'animate-drift-cloud'
        }`}
        style={reduceMotion ? undefined : { animationDelay: '5s' }}
      >
        <defs>
          <radialGradient id="cloudClayB" cx="40%" cy="25%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="78%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </radialGradient>
        </defs>
        <g fill="url(#cloudClayB)">
          <ellipse cx="118" cy="76" rx="84" ry="24" />
          <circle cx="80" cy="58" r="28" />
          <circle cx="122" cy="48" r="34" />
          <circle cx="158" cy="62" r="24" />
        </g>
      </svg>

      {/* Gentle Pastel Butterflies Gliding Along Viewport Sides */}
      <svg
        viewBox="0 0 64 56"
        className={`hidden sm:block absolute top-[38%] left-[2.5%] w-10 h-9 opacity-65 ${
          reduceMotion ? '' : 'animate-flutter'
        }`}
      >
        <ellipse cx="20" cy="22" rx="14" ry="11" transform="rotate(-22 20 22)" fill="#F9A8D4" />
        <ellipse cx="44" cy="22" rx="14" ry="11" transform="rotate(22 44 22)" fill="#F9A8D4" />
        <ellipse cx="23" cy="36" rx="10" ry="8" transform="rotate(14 23 36)" fill="#FDE047" />
        <ellipse cx="41" cy="36" rx="10" ry="8" transform="rotate(-14 41 36)" fill="#FDE047" />
        <rect x="30" y="16" width="4" height="24" rx="2" fill="#9D174D" />
      </svg>

      <svg
        viewBox="0 0 64 56"
        className={`hidden sm:block absolute top-[46%] right-[2.5%] w-9 h-8 opacity-60 ${
          reduceMotion ? '' : 'animate-flutter-alt'
        }`}
      >
        <ellipse cx="20" cy="22" rx="14" ry="11" transform="rotate(-22 20 22)" fill="#7DD3FC" />
        <ellipse cx="44" cy="22" rx="14" ry="11" transform="rotate(22 44 22)" fill="#7DD3FC" />
        <ellipse cx="23" cy="36" rx="10" ry="8" transform="rotate(14 23 36)" fill="#C4B5FD" />
        <ellipse cx="41" cy="36" rx="10" ry="8" transform="rotate(-14 41 36)" fill="#C4B5FD" />
        <rect x="30" y="16" width="4" height="24" rx="2" fill="#0369A1" />
      </svg>

      {/* Soft Pastel Rolling Meadow Hills & Gently Swaying Storybook Flowers */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-32 sm:h-44 opacity-68"
      >
        <defs>
          <linearGradient id="hillBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D9F99D" />
            <stop offset="100%" stopColor="#BBF7D0" />
          </linearGradient>
          <linearGradient id="hillFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DCFCE7" />
            <stop offset="100%" stopColor="#ECFCCB" />
          </linearGradient>
        </defs>
        <path
          d="M0,130 C240,55 480,175 760,115 C1040,55 1260,145 1440,95 L1440,220 L0,220 Z"
          fill="url(#hillBack)"
        />
        <path
          d="M0,165 C300,110 560,205 900,140 C1160,92 1320,165 1440,145 L1440,220 L0,220 Z"
          fill="url(#hillFront)"
        />

        {/* Swaying Meadow Flowers */}
        <g
          className={reduceMotion ? '' : 'animate-sway-flower'}
          style={{ transformOrigin: '130px 188px' }}
        >
          <path d="M130 188 Q128 168 132 152" stroke="#22C55E" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="132" cy="144" r="7" fill="#FDA4AF" />
          <circle cx="124" cy="149" r="7" fill="#FDA4AF" />
          <circle cx="140" cy="149" r="7" fill="#FDA4AF" />
          <circle cx="127" cy="156" r="7" fill="#FDA4AF" />
          <circle cx="137" cy="156" r="7" fill="#FDA4AF" />
          <circle cx="132" cy="150" r="6" fill="#FDE047" />
        </g>

        <g
          className={reduceMotion ? '' : 'animate-sway-flower'}
          style={reduceMotion ? undefined : { animationDelay: '1.8s', transformOrigin: '310px 195px' }}
        >
          <path d="M310 195 Q313 176 308 162" stroke="#16A34A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="308" cy="154" r="6" fill="#FFFFFF" />
          <circle cx="301" cy="159" r="6" fill="#FFFFFF" />
          <circle cx="315" cy="159" r="6" fill="#FFFFFF" />
          <circle cx="304" cy="165" r="6" fill="#FFFFFF" />
          <circle cx="312" cy="165" r="6" fill="#FFFFFF" />
          <circle cx="308" cy="160" r="5" fill="#FACC15" />
        </g>

        <g
          className={reduceMotion ? '' : 'animate-sway-flower'}
          style={reduceMotion ? undefined : { animationDelay: '2.6s', transformOrigin: '1145px 182px' }}
        >
          <path d="M1145 182 Q1142 162 1146 146" stroke="#22C55E" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="1146" cy="138" r="7" fill="#C4B5FD" />
          <circle cx="1138" cy="143" r="7" fill="#C4B5FD" />
          <circle cx="1154" cy="143" r="7" fill="#C4B5FD" />
          <circle cx="1141" cy="150" r="7" fill="#C4B5FD" />
          <circle cx="1151" cy="150" r="7" fill="#C4B5FD" />
          <circle cx="1146" cy="144" r="6" fill="#FEF08A" />
        </g>

        <g
          className={reduceMotion ? '' : 'animate-sway-flower'}
          style={reduceMotion ? undefined : { animationDelay: '0.9s', transformOrigin: '1310px 190px' }}
        >
          <path d="M1310 190 Q1314 172 1309 156" stroke="#16A34A" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <circle cx="1309" cy="148" r="6.5" fill="#FDBA74" />
          <circle cx="1302" cy="153" r="6.5" fill="#FDBA74" />
          <circle cx="1316" cy="153" r="6.5" fill="#FDBA74" />
          <circle cx="1305" cy="159" r="6.5" fill="#FDBA74" />
          <circle cx="1313" cy="159" r="6.5" fill="#FDBA74" />
          <circle cx="1309" cy="154" r="5.5" fill="#FEF08A" />
        </g>
      </svg>
    </div>
  );
};
