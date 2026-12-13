import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, SlidersHorizontal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { BrandProfile, InclusiveSettings } from '../types/app';
import { GENERATED_ASSETS } from '../data/worlds';
import { SONCA_GREETING_SPEECH, speakText, stopSpeaking } from '../utils/audio';
import { SonCaLogo } from './SonCaLogo';
import { SonCaMascot } from './SonCaMascot';
import { BrandFooter } from './BrandFooter';
import { VoiceSpeakerButton } from './VoiceSpeakerButton';

interface WelcomeScreenProps {
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onSelectSpace: (space: 'child' | 'teacher' | 'family') => void;
  onOpenAbout: () => void;
}

const WELCOME_GREETING_LINE_1 = 'Chào mừng bé đến với thế giới học tập Sơn Ca!';
const WELCOME_GREETING_LINE_2 = 'Hôm nay mình cùng khám phá thật nhiều điều thú vị nhé!';

interface PortalCardSpec {
  id: 'child' | 'teacher' | 'family';
  title: string;
  message: string;
  cta: string;
  image: string;
  imageAlt: string;
  fallbackGradient: string;
  surfaceBg: string;
  borderIdle: string;
  borderHover: string;
  titleColor: string;
  buttonStyle: string;
  sparkleColor: string;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  brand,
  inclusive,
  onToggleSound,
  onOpenAudioSettings,
  onSelectSpace,
  onOpenAbout,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handlePlayGreeting = () => {
    speakText(brand.greetingSpeech || SONCA_GREETING_SPEECH, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'greeting',
      customAudioDataUrl: brand.teacherGreetingAudioUrl,
      sourceId: 'welcome-greeting',
      userTriggered: true,
    });
  };

  const portalCards: PortalCardSpec[] = [
    {
      id: 'child',
      title: 'BÉ CÙNG KHÁM PHÁ',
      message: 'Học vui – Khám phá – Sáng tạo.',
      cta: 'Vào thế giới của bé',
      image: GENERATED_ASSETS.portalKidsGarden,
      imageAlt: 'Các bé mầm non vui vẻ khám phá khu vườn học tập kỳ diệu cùng Chim Sơn Ca',
      fallbackGradient: 'from-[#E5F3FF] via-[#F2FBF5] to-[#E3F3E9]',
      surfaceBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#F7FCFF] to-[#EDF9F2]',
      borderIdle: 'border-[#B9E2FA]',
      borderHover: 'hover:border-[#38BDF8]',
      titleColor: 'text-[#0E5E8A]',
      buttonStyle:
        'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] shadow-[0_5px_0_0_#0369A1,0_10px_20px_-6px_rgba(2,132,199,0.42)] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_0_#0369A1]',
      sparkleColor: 'text-[#38BDF8]',
    },
    {
      id: 'teacher',
      title: 'GÓC HỌC LIỆU CỦA CÔ NHUNG',
      message: 'Sáng tạo – Đồng hành – Ghi nhận.',
      cta: 'Vào góc của cô',
      image: GENERATED_ASSETS.portalTeacherClass,
      imageAlt: 'Cô giáo mầm non dịu dàng kể chuyện và hướng dẫn các bé trong lớp học sáng ấm',
      fallbackGradient: 'from-[#E6F5F3] via-[#FFFDF8] to-[#FFF5E1]',
      surfaceBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#F5FCFA] to-[#FFF8EA]',
      borderIdle: 'border-[#A7DBD4]',
      borderHover: 'hover:border-[#328A80]',
      titleColor: 'text-[#206B60]',
      buttonStyle:
        'bg-gradient-to-b from-[#45A79C] to-[#28786F] shadow-[0_5px_0_0_#1C5750,0_10px_20px_-6px_rgba(32,107,96,0.42)] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_0_#1C5750]',
      sparkleColor: 'text-[#F5C76B]',
    },
    {
      id: 'family',
      title: 'GIA ĐÌNH CÙNG BÉ',
      message: 'Thấu hiểu – Yêu thương – Đồng hành.',
      cta: 'Vào góc gia đình',
      image: GENERATED_ASSETS.portalFamilyHome,
      imageAlt: 'Ba mẹ và bé cùng ngồi đọc sách tranh ấm áp trong không gian gia đình',
      fallbackGradient: 'from-[#FCE8DD] via-[#FFF6F1] to-[#FFF5E1]',
      surfaceBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#FFF9F5] to-[#FCEEE5]',
      borderIdle: 'border-[#F7CCB4]',
      borderHover: 'hover:border-[#F08C5B]',
      titleColor: 'text-[#9A421E]',
      buttonStyle:
        'bg-gradient-to-b from-[#F59B6C] to-[#DC6A35] shadow-[0_5px_0_0_#A94B1E,0_10px_20px_-6px_rgba(220,106,53,0.4)] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_0_#A94B1E]',
      sparkleColor: 'text-[#F4B6C5]',
    },
  ];

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-x-hidden selection:bg-[#F5C76B]/40">
      {/* ============================================================
          NỀN HOẠT HÌNH 3D: NGÔI LÀNG HỌC TẬP KỲ DIỆU TOÀN MÀN HÌNH
         ============================================================ */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url(${GENERATED_ASSETS.welcomeVillageBg})` }}
        aria-hidden="true"
      />
      {/* Lớp sương ánh sáng pastel dịu giúp trung tâm luôn trong trẻo, dễ đọc */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 76% 72% at 50% 42%, rgba(255, 253, 248, 0.86) 0%, rgba(255, 250, 238, 0.62) 58%, rgba(229, 243, 255, 0.28) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Chuyển động thiên nhiên tinh tế ven khung hình (tôn trọng chế độ giảm chuyển động) */}
      {!inclusive.reduceMotion && (
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
          {/* Mây trắng trôi chậm phía trên */}
          <svg
            viewBox="0 0 180 68"
            className="hidden sm:block absolute top-6 left-[4%] w-32 opacity-55 animate-drift-cloud"
            fill="none"
          >
            <path
              d="M28 54h118a22 22 0 0 0 4-43.6A30 30 0 0 0 92 14a26 26 0 0 0-46 10A20 20 0 0 0 28 54Z"
              fill="#FFFFFF"
            />
          </svg>
          <svg
            viewBox="0 0 180 68"
            className="hidden md:block absolute top-12 right-[6%] w-28 opacity-50 animate-drift-cloud"
            style={{ animationDelay: '4s' }}
            fill="none"
          >
            <path
              d="M28 54h118a22 22 0 0 0 4-43.6A30 30 0 0 0 92 14a26 26 0 0 0-46 10A20 20 0 0 0 28 54Z"
              fill="#FFFFFF"
            />
          </svg>

          {/* Ngôi sao tri thức lấp lánh dịu nhẹ ở hai bên vùng tiêu đề */}
          <svg
            viewBox="0 0 32 32"
            className="hidden sm:block absolute top-[13%] left-[15%] w-6 h-6 animate-twinkle"
            fill="none"
          >
            <path
              d="M16 2 L19.2 12.8 L30 16 L19.2 19.2 L16 30 L12.8 19.2 L2 16 L12.8 12.8 Z"
              fill="#F5C76B"
            />
          </svg>
          <svg
            viewBox="0 0 32 32"
            className="hidden sm:block absolute top-[16%] right-[16%] w-5 h-5 animate-twinkle"
            style={{ animationDelay: '1.8s' }}
            fill="none"
          >
            <path
              d="M16 2 L19.2 12.8 L30 16 L19.2 19.2 L16 30 L12.8 19.2 L2 16 L12.8 12.8 Z"
              fill="#B9A6E5"
            />
          </svg>

          {/* Nhành lá non đung đưa nhẹ ở hai góc dưới */}
          <svg
            viewBox="0 0 64 64"
            className="hidden lg:block absolute bottom-12 left-5 w-11 h-11 opacity-75 animate-leaf-sway"
            fill="none"
          >
            <path
              d="M32 58 C32 38 14 26 10 12 C24 14 38 26 36 46 C42 30 52 24 58 20 C56 34 46 46 32 58 Z"
              fill="#6EE7B7"
              stroke="#328A80"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 64 64"
            className="hidden lg:block absolute bottom-14 right-6 w-10 h-10 opacity-70 animate-leaf-sway"
            style={{ animationDelay: '2.2s' }}
            fill="none"
          >
            <path
              d="M32 58 C32 38 14 26 10 12 C24 14 38 26 36 46 C42 30 52 24 58 20 C56 34 46 46 32 58 Z"
              fill="#F5C76B"
              stroke="#D4952E"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Cụm điều khiển âm thanh tinh tế góc trên phải */}
      <div className="absolute top-3.5 right-4 sm:top-4 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenAudioSettings}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#206B60]/18 shadow-sm hover:border-[#328A80] hover:bg-white text-xs font-bold text-[#206B60] transition-all cursor-pointer"
          aria-label="Mở cài đặt Âm thanh cùng bé"
          title="Âm thanh cùng bé – SON CA VOICE"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#328A80]" />
          <span className="hidden sm:inline">Âm thanh cùng bé</span>
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#206B60]/18 shadow-sm hover:border-[#328A80] hover:bg-white text-xs font-bold text-[#206B60] transition-all cursor-pointer"
          aria-label={inclusive.soundEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
          title={inclusive.soundEnabled ? 'Đang bật Lời cô dịu dàng' : 'Đang tắt giọng đọc'}
        >
          {inclusive.soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#328A80]" />
              <span className="hidden md:inline">Lời cô</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#94A3B8]" />
              <span className="hidden md:inline text-[#64748B]">Đã tắt tiếng</span>
            </>
          )}
        </button>
      </div>

      {/* ============================================================
          BỐ CỤC CHÍNH 4 KHU VỰC RÕ RÀNG – VỪA KHÍT 1 KHUNG MÀN HÌNH
         ============================================================ */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-4 pb-2.5 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
        {/* KHU VỰC 1: NHẬN DIỆN TÊN ỨNG DỤNG CĂN GIỮA PHÍA TRÊN */}
        <header className="flex flex-col items-center text-center pt-1">
          <motion.div
            initial={inclusive.reduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="drop-shadow-[0_10px_22px_rgba(32,107,96,0.18)]"
          >
            <SonCaLogo
              size="hero"
              customLogoDataUrl={brand.customLogoDataUrl}
              title={`Biểu trưng ${brand.appName}`}
            />
          </motion.div>

          <motion.div
            initial={inclusive.reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05 }}
            className="mt-1.5 space-y-0.5"
          >
            <h1 className="sonca-hero-title font-display font-extrabold tracking-tight leading-[1.16] text-[clamp(2rem,4.4vw,4.1rem)]">
              {brand.appName}
            </h1>
            <p className="font-display font-bold text-[clamp(1.2rem,2.1vw,1.8rem)] text-[#328A80] leading-snug">
              {brand.appVietnameseTitle}
            </p>
            <p className="text-[14.5px] sm:text-[16px] lg:text-[17px] font-semibold text-[#5C4A2B] leading-relaxed">
              {brand.tagline}
            </p>
          </motion.div>
        </header>

        {/* KHU VỰC 2: CỤM LINH VẬT SƠN CA CHÀO ĐÓN GỌN GÀNG, SINH ĐỘNG */}
        <motion.section
          aria-label="Lời chào từ linh vật Sơn Ca"
          initial={inclusive.reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.1 }}
          className="flex justify-center"
        >
          <div className="inline-flex items-center gap-3 sm:gap-3.5 px-3.5 sm:px-5 py-2 rounded-full bg-white/80 backdrop-blur-md border border-[#F5C76B]/55 shadow-[0_10px_28px_-14px_rgba(32,107,96,0.22)] max-w-2xl">
            <SonCaMascot
              mood="chao"
              size="sm"
              avatarOnly
              reduceMotion={inclusive.reduceMotion}
              customMascotDataUrl={brand.customMascotDataUrl}
              onSpeak={handlePlayGreeting}
            />

            <div className="text-left leading-snug">
              <p className="font-display font-bold text-[14px] sm:text-[16px] text-[#206B60]">
                “{WELCOME_GREETING_LINE_1}”
              </p>
              <p className="text-[12.5px] sm:text-[14px] font-semibold text-[#475569]">
                {WELCOME_GREETING_LINE_2}
              </p>
            </div>

            <VoiceSpeakerButton
              sourceId="welcome-greeting"
              onClick={handlePlayGreeting}
              size="icon"
              variant="warm"
              reduceMotion={inclusive.reduceMotion}
              ariaLabel="Nghe lời chào của bạn Sơn Ca"
              className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-b from-[#FFF5E1] to-[#FDE4AD] border-[#F5C76B] text-[#206B60] hover:scale-105"
            />
          </div>
        </motion.section>

        {/* KHU VỰC 3: BA CÁNH CỔNG HỌC TẬP 3D CAO CẤP */}
        <main className="w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 items-stretch">
            {portalCards.map((card, idx) => {
              const imgFailed = Boolean(failedImages[card.id]);
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  initial={inclusive.reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.14 + idx * 0.08, duration: 0.4 }}
                  onClick={() => {
                    stopSpeaking();
                    onSelectSpace(card.id);
                  }}
                  className={`portal-card-3d group text-center ${card.surfaceBg} rounded-[28px] border-2 ${card.borderIdle} ${card.borderHover} overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206B60]`}
                >
                  {/* Khung tranh minh họa 3D lớn nổi bật */}
                  <div
                    className={`relative aspect-[16/10] sm:aspect-[16/10] md:aspect-[4/2.75] w-full overflow-hidden bg-gradient-to-br ${card.fallbackGradient}`}
                  >
                    {!imgFailed ? (
                      <img
                        src={card.image}
                        alt={card.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                        }
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <SonCaLogo size="lg" customLogoDataUrl={brand.customLogoDataUrl} />
                      </div>
                    )}

                    {/* Ánh sáng mềm nối mượt ảnh 3D xuống thân thẻ */}
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/50 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Ngôi sao nhỏ lấp lánh nhẹ khi đưa chuột vào cánh cổng */}
                    {!inclusive.reduceMotion && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${card.sparkleColor}`}
                      >
                        <Sparkles className="w-5 h-5 drop-shadow-sm animate-twinkle" />
                      </span>
                    )}
                  </div>

                  {/* Nội dung thẻ gọn gàng, cân đối & nút hành động 3D nổi bật */}
                  <div className="px-4 sm:px-5 pt-3.5 pb-4 sm:pb-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h2
                        className={`font-display font-bold text-[17px] lg:text-[19px] leading-snug tracking-tight ${card.titleColor}`}
                      >
                        {card.title}
                      </h2>
                      <p className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#475569]">
                        {card.message}
                      </p>
                    </div>

                    <div
                      className={`w-full py-2.5 sm:py-3 px-4 rounded-2xl text-white font-display font-bold text-[14.5px] sm:text-[15.5px] inline-flex items-center justify-center gap-2 transition-all ${card.buttonStyle}`}
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </main>

        {/* KHU VỰC 4: CHÂN TRANG THƯƠNG HIỆU SIÊU TINH GỌN (48–64PX) */}
        <BrandFooter brand={brand} onOpenAbout={onOpenAbout} className="mt-1" />
      </div>
    </div>
  );
};
