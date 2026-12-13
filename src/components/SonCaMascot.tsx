import React, { useEffect, useId, useState } from 'react';
import { Loader2, RotateCcw, Volume2 } from 'lucide-react';
import type { SonCaMood, ThoBongMood } from '../types/app';
import {
  subscribeSpeechState,
  subscribeVoicePlayback,
  type SpeechTone,
  type VoicePlaybackState,
} from '../utils/audio';

export interface SonCaMascotProps {
  mood?: ThoBongMood;
  message?: string;
  onSpeak?: () => void;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  reduceMotion?: boolean;
  compact?: boolean;
  avatarOnly?: boolean;
  customMascotDataUrl?: string;
  onMoodAction?: (mood: SonCaMood, spokenText: string, tone?: SpeechTone) => void;
}

function normalizeMood(mood?: ThoBongMood): SonCaMood {
  switch (mood) {
    case 'chao':
    case 'doc_sach':
    case 'quan_sat':
    case 'suy_nghi':
    case 'khoa_hoc':
    case 've_tranh':
    case 'robot':
    case 'ke_chuyen':
    case 'dong_vien':
    case 'chuc_mung':
    case 'tam_biet':
      return mood;
    case 'vo_tay':
      return 'chuc_mung';
    case 'lang_nghe':
    case 'chi_dan':
      return 'quan_sat';
    case 'mim_cuoi':
    default:
      return 'chao';
  }
}

export const SON_CA_MOOD_LABELS: Record<SonCaMood, string> = {
  chao: 'Sơn Ca vẫy cánh chào bé!',
  doc_sach: 'Sơn Ca đang đọc sách cùng bé',
  quan_sat: 'Sơn Ca chăm chú quan sát cùng bé',
  suy_nghi: 'Sơn Ca cùng bé suy nghĩ thật kỹ nhé',
  khoa_hoc: 'Sơn Ca khám phá khoa học kỳ thú',
  ve_tranh: 'Sơn Ca vẽ tranh sáng tạo cùng bé',
  robot: 'Sơn Ca điều khiển robot thật vui',
  ke_chuyen: 'Sơn Ca kể chuyện thật hay cho bé nghe',
  dong_vien: 'Sơn Ca động viên bé cố lên nào!',
  chuc_mung: 'Sơn Ca chúc mừng bé thật rực rỡ!',
  tam_biet: 'Sơn Ca vẫy cánh hẹn gặp lại bé yêu!',
};

const ALL_GESTURES: { mood: SonCaMood; label: string; speech: string; tone: SpeechTone }[] = [
  {
    mood: 'chao',
    label: 'Chào bé',
    speech:
      'Xin chào bạn nhỏ! Mình là Sơn Ca, người bạn nhỏ của cô Nhung. Hôm nay, chúng mình sẽ cùng học, cùng chơi và khám phá thật nhiều điều thú vị nhé!',
    tone: 'greeting',
  },
  {
    mood: 'doc_sach',
    label: 'Đọc sách',
    speech: 'Mỗi trang sách mở ra một thế giới thật đẹp! Bé thích khám phá chữ cái hay nghe truyện trước nào?',
    tone: 'story',
  },
  {
    mood: 'quan_sat',
    label: 'Quan sát',
    speech: 'Chúng mình cùng nhìn thật kỹ bằng chiếc kính lúp nhỏ xem có điều gì thú vị đang ẩn giấu nhé!',
    tone: 'instruction',
  },
  {
    mood: 'suy_nghi',
    label: 'Suy nghĩ',
    speech: 'Ừm, chúng mình cùng suy nghĩ thật chậm rãi và tìm ra quy luật bí mật nhé!',
    tone: 'hint',
  },
  {
    mood: 'khoa_hoc',
    label: 'Khoa học',
    speech: 'Cùng Sơn Ca quan sát, dự đoán và làm những thí nghiệm khoa học thật kỳ diệu nhé!',
    tone: 'instruction',
  },
  {
    mood: 've_tranh',
    label: 'Vẽ tranh',
    speech: 'Bé thích pha màu và vẽ bức tranh thật rực rỡ theo trí tưởng tượng của riêng bé không nào?',
    tone: 'instruction',
  },
  {
    mood: 'robot',
    label: 'Robot',
    speech: 'Bíp bíp! Cùng Sơn Ca bấm mũi tên điều khiển bạn Robot đi đúng đường nhé!',
    tone: 'instruction',
  },
  {
    mood: 'ke_chuyen',
    label: 'Kể chuyện',
    speech: 'Ngồi ngay ngắn nào bé yêu, Sơn Ca kể cho bé nghe một câu chuyện thật ấm áp nhé!',
    tone: 'story',
  },
  {
    mood: 'dong_vien',
    label: 'Động viên',
    speech: 'Cô Nhung và Sơn Ca luôn tin bé làm được! Bé cứ chậm rãi quan sát và khám phá theo cách riêng của mình nhé!',
    tone: 'encouragement',
  },
  {
    mood: 'chuc_mung',
    label: 'Chúc mừng',
    speech: 'Hoan hô bé! Bé thật chăm chỉ và mỗi ngày lại gieo thêm thật nhiều mầm tri thức tươi xanh!',
    tone: 'encouragement',
  },
  {
    mood: 'tam_biet',
    label: 'Tạm biệt',
    speech: 'Sơn Ca vẫy cánh chào tạm biệt bé nhé! Hẹn gặp lại bé trong chuyến khám phá lần sau thật vui!',
    tone: 'greeting',
  },
];

const FEATURED_MOODS: SonCaMood[] = ['chao', 'doc_sach', 'khoa_hoc', 'dong_vien', 'chuc_mung'];

/**
 * Linh vật 3D hoạt hình: Chim Sơn Ca thông thái.
 * Bộ lông vàng kem ấm áp, đôi mắt to tròn thân thiện, đôi cánh nhỏ linh hoạt, khăn quàng xanh ngọc (#328A80).
 * Hỗ trợ đầy đủ 11 trạng thái biểu cảm & chuyển động nhẹ nhàng theo từng hoạt động của trẻ.
 */
export const SonCaMascot: React.FC<SonCaMascotProps> = ({
  mood = 'chao',
  message,
  onSpeak,
  size = 'md',
  reduceMotion = false,
  compact = false,
  avatarOnly = false,
  customMascotDataUrl,
  onMoodAction,
}) => {
  const uid = useId().replace(/:/g, '');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [playback, setPlayback] = useState<VoicePlaybackState>({
    activeSourceId: null,
    phase: 'idle',
  });
  const [showAllMoods, setShowAllMoods] = useState(false);

  useEffect(() => {
    const unsubSpeech = subscribeSpeechState(setIsSpeaking);
    const unsubPlayback = subscribeVoicePlayback(setPlayback);
    return () => {
      unsubSpeech();
      unsubPlayback();
    };
  }, []);

  const activeMood = normalizeMood(mood);

  const dim =
    size === 'sm'
      ? 'w-16 h-16 sm:w-20 sm:h-20'
      : size === 'lg'
      ? 'w-28 h-28 sm:w-32 sm:h-32'
      : size === 'hero'
      ? 'w-32 h-32 sm:w-40 sm:h-40'
      : 'w-20 h-20 sm:w-24 sm:h-24';

  const isWaving = activeMood === 'chao' || activeMood === 'tam_biet';
  const isReading = activeMood === 'doc_sach';
  const isObserving = activeMood === 'quan_sat';
  const isThinking = activeMood === 'suy_nghi';
  const isScience = activeMood === 'khoa_hoc';
  const isPainting = activeMood === 've_tranh';
  const isRobot = activeMood === 'robot';
  const isStory = activeMood === 'ke_chuyen';
  const isEncouraging = activeMood === 'dong_vien';
  const isCelebrating = activeMood === 'chuc_mung';
  const isGoodbye = activeMood === 'tam_biet';

  const hasHappyArcEyes = isCelebrating || isEncouraging || isStory;

  const bodyMotionClass = reduceMotion
    ? ''
    : isCelebrating
    ? 'animate-happy-hop'
    : 'animate-breathe';

  const stageBgGradient = isCelebrating
    ? 'from-[#FFF5E1] via-[#FEF08A] to-[#D9F3EE]'
    : isEncouraging || isGoodbye
    ? 'from-[#FCE7EE] via-[#FFF5E1] to-[#FDF2F8]'
    : isScience || isRobot
    ? 'from-[#E2F4F1] via-[#FFF5E1] to-[#EDE9FE]'
    : isPainting || isStory
    ? 'from-[#EFEAFA] via-[#FFF5E1] to-[#FCE7EE]'
    : 'from-[#E4F4F2] via-[#FFF5E1] to-[#FEF3C7]';

  const svgIllustration = (
    <svg viewBox="0 0 156 156" className="w-[108%] h-[108%] overflow-visible" aria-hidden="true">
      <defs>
        {/* Bộ lông vàng kem 3D mềm mịn */}
        <radialGradient id={`sc-feather-${uid}`} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="52%" stopColor="#FFF0C2" />
          <stop offset="86%" stopColor="#F5C76B" />
          <stop offset="100%" stopColor="#E4A943" />
        </radialGradient>

        {/* Bụng kem ấm áp */}
        <radialGradient id={`sc-belly-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#FFF5E1" />
          <stop offset="100%" stopColor="#FDE4B0" />
        </radialGradient>

        {/* Cánh vàng mật ong */}
        <linearGradient id={`sc-wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBE09B" />
          <stop offset="60%" stopColor="#F5C76B" />
          <stop offset="100%" stopColor="#D99B32" />
        </linearGradient>

        {/* Khăn quàng Xanh Sơn Ca (#328A80) */}
        <linearGradient id={`sc-scarf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4BB3A7" />
          <stop offset="55%" stopColor="#328A80" />
          <stop offset="100%" stopColor="#21635B" />
        </linearGradient>

        {/* Mỏ cam ngọt ngào */}
        <linearGradient id={`sc-beak-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EA8C1A" />
        </linearGradient>

        {/* Bóng chạm đất mềm */}
        <radialGradient id={`sc-shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(50,138,128,0.24)" />
          <stop offset="100%" stopColor="rgba(50,138,128,0)" />
        </radialGradient>

        <filter id={`sc-drop-${uid}`} x="-16%" y="-16%" width="132%" height="136%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1D4B45" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Bóng nền dịu */}
      <ellipse cx="78" cy="140" rx="38" ry="8" fill={`url(#sc-shadow-${uid})`} />

      {/* Thân nhân vật Chim Sơn Ca 3D */}
      <g className={bodyMotionClass} filter={`url(#sc-drop-${uid})`}>
        {/* Đuôi nhỏ phía sau */}
        <path
          d="M52 118 Q36 124 38 112 Q44 106 56 109 Z"
          fill={`url(#sc-wing-${uid})`}
        />

        {/* Hai chân cam nhỏ đáng yêu */}
        <g stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M66 127 L64 136 M58 137 L64 136 L70 137" />
          <path d="M90 127 L92 136 M86 137 L92 136 L98 137" />
        </g>

        {/* Thân chim tròn trịa */}
        <ellipse cx="78" cy="108" rx="30" ry="25" fill={`url(#sc-feather-${uid})`} />
        <ellipse cx="78" cy="112" rx="19" ry="16" fill={`url(#sc-belly-${uid})`} />

        {/* Cánh trái (vẫy nhẹ khi chào, tạm biệt, chúc mừng, kể chuyện) */}
        <g
          className={
            reduceMotion
              ? ''
              : isWaving || isCelebrating || isSpeaking
              ? 'animate-wing-wave'
              : ''
          }
          style={{ transformOrigin: '52px 104px' }}
        >
          {isWaving || isCelebrating ? (
            <path
              d="M52 99 C30 88 20 68 33 61 C44 56 54 75 56 96 Z"
              fill={`url(#sc-wing-${uid})`}
              stroke="#D99B32"
              strokeWidth="1.4"
            />
          ) : (
            <path
              d="M52 98 C35 100 32 117 44 122 C52 125 58 114 57 102 Z"
              fill={`url(#sc-wing-${uid})`}
              stroke="#D99B32"
              strokeWidth="1.4"
            />
          )}
        </g>

        {/* Cánh phải (thay đổi linh hoạt theo đạo cụ) */}
        <g
          className={
            reduceMotion ? '' : isCelebrating ? 'animate-wing-wave-right' : ''
          }
          style={{ transformOrigin: '104px 104px' }}
        >
          {isCelebrating ? (
            <path
              d="M104 99 C126 88 136 68 123 61 C112 56 102 75 100 96 Z"
              fill={`url(#sc-wing-${uid})`}
              stroke="#D99B32"
              strokeWidth="1.4"
            />
          ) : isThinking ? (
            <path
              d="M102 100 C114 96 112 81 100 84 C94 86 94 97 100 103 Z"
              fill={`url(#sc-wing-${uid})`}
              stroke="#D99B32"
              strokeWidth="1.4"
            />
          ) : (
            <path
              d="M104 98 C121 100 124 117 112 122 C104 125 98 114 99 102 Z"
              fill={`url(#sc-wing-${uid})`}
              stroke="#D99B32"
              strokeWidth="1.4"
            />
          )}
        </g>

        {/* Khăn quàng Xanh Sơn Ca (#328A80) nổi bật */}
        <path
          d="M50 88 Q78 99 106 88 C108 95 103 102 96 104 Q78 110 60 104 C53 102 48 95 50 88 Z"
          fill={`url(#sc-scarf-${uid})`}
        />
        <path
          d="M86 97 L98 95 L103 115 Q95 120 88 115 Z"
          fill={`url(#sc-scarf-${uid})`}
        />
        <ellipse cx="92" cy="98" rx="6.5" ry="4.6" fill="#4BB3A7" />
        {/* Họa tiết sao vàng nhỏ trên khăn quàng */}
        <circle cx="94" cy="109" r="2.2" fill="#F5C76B" />

        {/* Đầu Chim Sơn Ca 3D tròn ấm áp + nghiêng đầu thân thiện khi chào */}
        <g className={!reduceMotion && isWaving ? 'animate-head-tilt' : ''}>
        <ellipse cx="78" cy="64" rx="34" ry="30" fill={`url(#sc-feather-${uid})`} />
        {/* Ánh sáng bóng nhẹ trên trán */}
        <ellipse cx="69" cy="45" rx="14" ry="6.5" fill="#FFFFFF" opacity="0.72" />

        {/* Chỏm lông Sơn Ca đặc trưng trên đỉnh đầu */}
        <g className={reduceMotion ? '' : 'animate-ear-wiggle'} style={{ transformOrigin: '78px 36px' }}>
          <path
            d="M73 36 C68 22 77 17 80 32 C84 20 93 24 85 37 Z"
            fill={`url(#sc-wing-${uid})`}
            stroke="#D99B32"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Mầm xanh nhỏ tinh tế cạnh chỏm lông */}
          <path
            d="M84 34 C91 29 96 31 93 36 C90 39 85 37 84 34 Z"
            fill="#328A80"
          />
        </g>

        {/* Má hồng yêu thương (#F4B6C5) */}
        <ellipse cx="53" cy="72" rx="7.5" ry="4.8" fill="#F4B6C5" opacity="0.82" />
        <ellipse cx="103" cy="72" rx="7.5" ry="4.8" fill="#F4B6C5" opacity="0.82" />

        {/* Đôi mắt to tròn thân thiện */}
        {hasHappyArcEyes ? (
          <g stroke="#1E293B" strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path d="M56 63 Q63 54 70 63" />
            <path d="M86 63 Q93 54 100 63" />
          </g>
        ) : (
          <g>
            {isThinking && (
              <>
                <path d="M56 51 Q63 48 69 51" fill="none" stroke="#855B19" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M87 49 Q94 45 100 50" fill="none" stroke="#855B19" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
            <g className={reduceMotion ? '' : 'animate-eye-blink'}>
              <ellipse cx="63" cy="62" rx="6.3" ry="7" fill="#1E293B" />
              <circle cx="61" cy="59.4" r="2.4" fill="#FFFFFF" />
              <circle cx="65.5" cy="64.5" r="1.2" fill="#FFF5E1" />
            </g>

            <g className={reduceMotion ? '' : 'animate-eye-blink'}>
              <ellipse cx="93" cy="62" rx="6.3" ry="7" fill="#1E293B" />
              <circle cx="91" cy="59.4" r="2.4" fill="#FFFFFF" />
              <circle cx="95.5" cy="64.5" r="1.2" fill="#FFF5E1" />
            </g>
          </g>
        )}

        {/* Kính bảo hộ khoa học nhỏ khi ở trạng thái khám phá khoa học */}
        {isScience && (
          <g>
            <circle cx="63" cy="62" r="11.5" fill="#E0F7FA" fillOpacity="0.28" stroke="#328A80" strokeWidth="2.8" />
            <circle cx="93" cy="62" r="11.5" fill="#E0F7FA" fillOpacity="0.28" stroke="#328A80" strokeWidth="2.8" />
            <line x1="74.5" y1="62" x2="81.5" y2="62" stroke="#328A80" strokeWidth="2.8" />
          </g>
        )}

        {/* Mỏ Chim Sơn Ca (mở nhẹ nhàng khi đang nói/đọc) */}
        <g
          className={isSpeaking && !reduceMotion ? 'animate-beak-talk' : ''}
          style={{ transformOrigin: '78px 73px' }}
        >
          <path
            d="M70 70 Q78 65 86 70 L78 78 Z"
            fill={`url(#sc-beak-${uid})`}
            stroke="#C26A0B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {(isSpeaking || isCelebrating || isStory || isWaving) && (
            <path
              d="M73 74 Q78 82 83 74 Z"
              fill="#FB7185"
              stroke="#C26A0B"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
        </g>
        </g>

        {/* =====================================================
            ĐẠO CỤ SINH ĐỘNG CHO 11 TRẠNG THÁI CHIM SƠN CA
           ===================================================== */}

        {/* 1. Đọc sách */}
        {isReading && (
          <g transform="translate(46, 102)">
            <path
              d="M4 8 Q18 2 32 9 Q46 2 60 8 L57 26 Q44 21 32 27 Q20 21 7 26 Z"
              fill="#FFFFFF"
              stroke="#328A80"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="32" y1="9" x2="32" y2="27" stroke="#328A80" strokeWidth="2" />
            <line x1="11" y1="14" x2="25" y2="15" stroke="#F5C76B" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="39" y1="15" x2="53" y2="14" stroke="#B9A6E5" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {/* 2. Quan sát (Kính lúp xanh ngọc) */}
        {isObserving && (
          <g className={reduceMotion ? '' : 'animate-point-guide'}>
            <line x1="116" y1="106" x2="128" y2="120" stroke="#328A80" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="110" cy="96" r="12" fill="#E0F7F4" fillOpacity="0.82" stroke="#328A80" strokeWidth="3.2" />
            <path d="M104 91 Q108 88 113 90" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* 3. Khám phá khoa học (Bình thí nghiệm lấp lánh) */}
        {isScience && (
          <g className={reduceMotion ? '' : 'animate-float-slow'}>
            <path
              d="M114 90 L122 90 L122 98 L131 114 Q132 119 126 119 L110 119 Q104 119 105 114 L114 98 Z"
              fill="#E0F7FA"
              stroke="#328A80"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M108 112 L128 112 L126 117 L110 117 Z" fill="#B9A6E5" />
            <circle cx="118" cy="83" r="3" fill="#F5C76B" />
            <circle cx="126" cy="76" r="2.2" fill="#F4B6C5" />
          </g>
        )}

        {/* 4. Vẽ tranh (Bảng màu & cọ vẽ) */}
        {isPainting && (
          <g>
            <ellipse cx="116" cy="112" rx="15" ry="11" fill="#FFF5E1" stroke="#D99B32" strokeWidth="2.2" />
            <circle cx="110" cy="109" r="3" fill="#F4B6C5" />
            <circle cx="118" cy="106" r="3" fill="#328A80" />
            <circle cx="124" cy="112" r="3" fill="#B9A6E5" />
            <circle cx="115" cy="116" r="2.6" fill="#F5C76B" />
            <line x1="104" y1="100" x2="128" y2="82" stroke="#855B19" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M126 84 L134 76 Q136 81 131 86 Z" fill="#328A80" />
          </g>
        )}

        {/* 5. Điều khiển robot (Bộ điều khiển nhỏ & ăng-ten vui) */}
        {isRobot && (
          <g>
            <rect x="102" y="98" width="26" height="19" rx="6" fill="#328A80" stroke="#21635B" strokeWidth="2" />
            <line x1="115" y1="98" x2="115" y2="88" stroke="#328A80" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="115" cy="85" r="3.5" fill="#F5C76B" className={reduceMotion ? '' : 'animate-twinkle'} />
            <circle cx="109" cy="107" r="2.6" fill="#FFF5E1" />
            <circle cx="121" cy="105" r="2.2" fill="#F4B6C5" />
            <circle cx="121" cy="111" r="2.2" fill="#F5C76B" />
          </g>
        )}

        {/* 6. Kể chuyện (Trang truyện thần tiên & nốt nhạc dịu) */}
        {isStory && (
          <g>
            <path
              d="M52 108 Q65 102 78 109 Q91 102 104 108 L101 124 Q89 119 78 125 Q67 119 55 124 Z"
              fill="#FFFDF5"
              stroke="#B9A6E5"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M116 42 L116 54 M116 42 L125 40 L125 51" stroke="#B9A6E5" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="113.5" cy="54" r="3" fill="#B9A6E5" />
            <circle cx="122.5" cy="51" r="3" fill="#F4B6C5" />
          </g>
        )}

        {/* 7. Động viên bé (Trái tim hồng yêu thương) */}
        {isEncouraging && (
          <path
            d="M78 125 C78 125 63 115 63 107 C63 102 67 99 72 100 C75 100.8 77 103 78 105 C79 103 81 100.8 84 100 C89 99 93 102 93 107 C93 115 78 125 78 125 Z"
            fill="#F4B6C5"
            stroke="#D6748E"
            strokeWidth="1.6"
          />
        )}

        {/* 8. Tạm biệt bé (Trái tim nhỏ bay nhẹ) */}
        {isGoodbye && (
          <g className={reduceMotion ? '' : 'animate-float-slow'}>
            <path
              d="M30 42 C30 42 21 36 21 31 C21 28 24 26 27 27 C28.6 27.5 29.5 28.8 30 30 C30.5 28.8 31.4 27.5 33 27 C36 26 39 28 39 31 C39 36 30 42 30 42 Z"
              fill="#F4B6C5"
            />
          </g>
        )}
      </g>

      {/* Ngôi sao chúc mừng & bong bóng suy nghĩ */}
      {isCelebrating && (
        <g className={reduceMotion ? '' : 'animate-twinkle'}>
          <path d="M24 22 L27 30 L35 32 L27 35 L24 43 L21 35 L13 32 L21 30 Z" fill="#F5C76B" />
          <path d="M132 18 L134 24 L140 26 L134 28 L132 34 L130 28 L124 26 L130 24 Z" fill="#F4B6C5" />
          <circle cx="136" cy="48" r="4" fill="#328A80" />
          <circle cx="20" cy="54" r="3.5" fill="#B9A6E5" />
        </g>
      )}

      {isThinking && (
        <g className={reduceMotion ? '' : 'animate-float-slow'}>
          <circle cx="120" cy="44" r="4" fill="#FFFFFF" stroke="#B9A6E5" strokeWidth="2" />
          <circle cx="131" cy="30" r="8" fill="#FFFFFF" stroke="#B9A6E5" strokeWidth="2" />
          <circle cx="138" cy="24" r="6" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );

  const avatarButton = (
    <button
      type="button"
      onClick={onSpeak}
      aria-label={SON_CA_MOOD_LABELS[activeMood]}
      title={onSpeak ? 'Chạm vào Chim Sơn Ca để nghe lời hướng dẫn' : SON_CA_MOOD_LABELS[activeMood]}
      className={`relative shrink-0 ${dim} rounded-[28px] bg-gradient-to-b ${stageBgGradient} border-[3px] border-white shadow-[0_10px_22px_-6px_rgba(50,138,128,0.26),0_4px_0_0_rgba(50,138,128,0.22),inset_0_3px_6px_rgba(255,255,255,0.9)] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#328A80] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer overflow-visible`}
    >
      {isSpeaking && !reduceMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-[32px] border-2 border-[#328A80]/70 animate-sound-wave"
        />
      )}
      {customMascotDataUrl ? (
        <img
          src={customMascotDataUrl}
          alt={SON_CA_MOOD_LABELS[activeMood]}
          className={`w-full h-full object-cover rounded-[24px] ${bodyMotionClass}`}
        />
      ) : (
        svgIllustration
      )}
    </button>
  );

  if (avatarOnly) {
    return avatarButton;
  }

  return (
    <div
      className={`flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 ${
        compact ? '' : 'toy-surface rounded-3xl p-3.5 sm:p-4'
      }`}
    >
      {avatarButton}

      {(message || onMoodAction) && (
        <div className="flex-1 min-w-0 w-full text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 mb-1">
            <span className="text-xs sm:text-sm font-display font-bold text-[#256F67]">
              Chim Sơn Ca thông thái · {SON_CA_MOOD_LABELS[activeMood]}
            </span>
            {onSpeak && (
              <button
                type="button"
                onClick={onSpeak}
                className={`toy-btn-soft inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  playback.phase === 'error'
                    ? 'bg-[#FFFBEB] text-[#B45309] ring-2 ring-[#FCD34D]'
                    : playback.phase === 'preparing'
                    ? 'text-[#0369A1] ring-2 ring-[#BAE6FD]'
                    : isSpeaking
                    ? 'text-[#256F67] ring-2 ring-[#328A80]/50'
                    : 'text-[#256F67]'
                }`}
                aria-label="Nghe lại lời Chim Sơn Ca"
              >
                {playback.phase === 'preparing' ? (
                  <Loader2 className={`w-3.5 h-3.5 text-[#0284C7] ${reduceMotion ? '' : 'animate-spin'}`} />
                ) : playback.phase === 'error' ? (
                  <RotateCcw className="w-3.5 h-3.5 text-[#B45309]" />
                ) : (
                  <Volume2 className={`w-3.5 h-3.5 text-[#328A80] ${isSpeaking && !reduceMotion ? 'animate-pulse' : ''}`} />
                )}
                {playback.phase === 'preparing'
                  ? 'Cô chuẩn bị lời đọc nhé!'
                  : isSpeaking
                  ? 'Cô đang đọc...'
                  : playback.phase === 'error'
                  ? 'Chạm nghe lại nhé'
                  : 'Nghe lại'}
              </button>
            )}
          </div>

          {message && (
            <p className="text-sm sm:text-base font-bold text-[#1E293B] leading-relaxed">
              {message}
            </p>
          )}
          {playback.phase === 'error' && playback.message && onSpeak && (
            <p className="mt-1 text-xs font-bold text-[#B45309]">
              {playback.message}
            </p>
          )}

          {onMoodAction && (
            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              {(showAllMoods
                ? ALL_GESTURES
                : ALL_GESTURES.filter((g) => FEATURED_MOODS.includes(g.mood))
              ).map((g) => (
                <button
                  key={g.mood}
                  type="button"
                  onClick={() => onMoodAction(g.mood, g.speech, g.tone)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeMood === g.mood
                      ? 'bg-[#328A80] text-white shadow-[0_3px_0_0_#22615A]'
                      : 'bg-[#FFF5E1] text-[#256F67] border border-[#F5C76B]/60 hover:bg-[#FCEEC8]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAllMoods((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#64748B] hover:text-[#256F67] bg-white border border-[#E5DFD2] cursor-pointer whitespace-nowrap"
              >
                {showAllMoods ? 'Thu gọn' : 'Xem đủ 11 biểu cảm'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
