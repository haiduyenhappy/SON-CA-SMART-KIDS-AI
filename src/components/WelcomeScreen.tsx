import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Compass, HeartHandshake, Volume2, VolumeX } from 'lucide-react';
import type { BrandProfile, InclusiveSettings } from '../types/app';
import { GENERATED_ASSETS } from '../data/worlds';
import { speakText, stopSpeaking } from '../utils/audio';
import { SonCaLogo } from './SonCaLogo';
import { SonCaMascot } from './SonCaMascot';
import { BrandFooter } from './BrandFooter';

interface WelcomeScreenProps {
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  onToggleSound: () => void;
  onSelectSpace: (space: 'child' | 'teacher' | 'family') => void;
  onOpenAbout: () => void;
}

const WELCOME_GREETING =
  'Xin chào! Chào mừng đến với thế giới học tập của bé. Cùng cô Nhung và bạn Sơn Ca khám phá những điều kỳ diệu mỗi ngày nhé!';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  brand,
  inclusive,
  onToggleSound,
  onSelectSpace,
  onOpenAbout,
}) => {
  const spokenRef = useRef(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handlePlayGreeting = () => {
    spokenRef.current = true;
    speakText(WELCOME_GREETING, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: 'greeting',
      customAudioDataUrl: brand.teacherGreetingAudioUrl,
    });
  };

  const spaceCards = [
    {
      id: 'child' as const,
      title: 'BÉ CÙNG KHÁM PHÁ',
      subtitle: 'Học vui – Khám phá – Sáng tạo',
      cta: 'Vào thế giới của bé',
      image: GENERATED_ASSETS.worldAdventure,
      icon: Compass,
      borderColor: 'border-[#7DD3FC]',
      badgeBg: 'bg-[#E0F2FE] text-[#0369A1]',
      btnBg: 'bg-[#0284C7] hover:bg-[#0369A1]',
      ringColor: 'hover:border-[#0284C7]',
    },
    {
      id: 'teacher' as const,
      title: 'GÓC HỌC LIỆU CỦA CÔ NHUNG',
      subtitle: 'Cô sáng tạo – Cô đồng hành – Cô ghi nhận',
      cta: 'Vào góc của cô',
      image: GENERATED_ASSETS.storyForest,
      icon: BookOpen,
      borderColor: 'border-[#99D6CE]',
      badgeBg: 'bg-[#E6F7F5] text-[#21635B]',
      btnBg: 'bg-[#328A80] hover:bg-[#246E66]',
      ringColor: 'hover:border-[#328A80]',
    },
    {
      id: 'family' as const,
      title: 'GIA ĐÌNH CÙNG BÉ',
      subtitle: 'Thấu hiểu – Yêu thương – Cùng bé lớn khôn',
      cta: 'Vào góc gia đình',
      image: GENERATED_ASSETS.welcomeFamilyReading,
      icon: HeartHandshake,
      borderColor: 'border-[#FDBA74]',
      badgeBg: 'bg-[#FFF3E0] text-[#B45309]',
      btnBg: 'bg-[#EA580C] hover:bg-[#C2410C]',
      ringColor: 'hover:border-[#EA580C]',
    },
  ];

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-x-hidden">
      {/* Soft magical learning village backdrop */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center opacity-22 pointer-events-none"
        style={{ backgroundImage: `url(${GENERATED_ASSETS.villageHero})` }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 -z-10 bg-gradient-to-b from-[#FFFDF8]/90 via-[#F8FCFB]/88 to-[#FFF9EE]/95 pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-6 flex-1 flex flex-col justify-between gap-6">
        {/* Top Brand Bar */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SonCaLogo size="md" customLogoDataUrl={brand.customLogoDataUrl} />
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[#21635B] tracking-tight leading-tight">
                {brand.appName}
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#B47412]">
                {brand.appVietnameseTitle} · {brand.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="toy-btn-soft inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-[#21635B] cursor-pointer shrink-0"
            aria-label={inclusive.soundEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
          >
            {inclusive.soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[#328A80]" />
                <span className="hidden sm:inline">Đang bật tiếng</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[#94A3B8]" />
                <span className="hidden sm:inline">Đang tắt tiếng</span>
              </>
            )}
          </button>
        </header>

        {/* Centerpiece: Chim Sơn Ca Greeting + 3 Space Entry Cards */}
        <section className="space-y-6 my-auto">
          {/* Mascot Greeting Banner */}
          <div className="bg-white/90 backdrop-blur-md rounded-[30px] border-2 border-[#E5DFD2] p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(33,99,91,0.18)] flex flex-col sm:flex-row items-center gap-4">
            <div className="shrink-0">
              <SonCaMascot
                mood="chao"
                size="md"
                reduceMotion={inclusive.reduceMotion}
                customMascotDataUrl={brand.customMascotDataUrl}
                onSpeak={handlePlayGreeting}
              />
            </div>
            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#328A80]">
                Linh vật Sơn Ca gửi lời chào
              </p>
              <p className="font-display font-bold text-base sm:text-lg text-[#1E293B] leading-snug">
                “{WELCOME_GREETING}”
              </p>
            </div>
            <button
              type="button"
              onClick={handlePlayGreeting}
              className="toy-btn-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-display font-bold text-[#21635B] cursor-pointer shrink-0"
            >
              <Volume2 className="w-4 h-4 text-[#328A80]" />
              Nghe lời chào
            </button>
          </div>

          {/* 3 Prominent Space Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {spaceCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  initial={inclusive.reduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08, duration: 0.35 }}
                  whileHover={inclusive.reduceMotion ? undefined : { y: -6 }}
                  whileTap={inclusive.reduceMotion ? undefined : { scale: 0.985 }}
                  onClick={() => {
                    stopSpeaking();
                    onSelectSpace(card.id);
                  }}
                  className={`group text-left bg-white rounded-[32px] border-2 ${card.borderColor} ${card.ringColor} overflow-hidden shadow-[0_18px_40px_-20px_rgba(30,41,59,0.22)] hover:shadow-[0_24px_48px_-18px_rgba(30,41,59,0.28)] transition-all flex flex-col cursor-pointer`}
                >
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F8FAFC]">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                    <div
                      className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${card.badgeBg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {card.id === 'child'
                        ? 'Dành cho bé'
                        : card.id === 'teacher'
                        ? 'Dành cho cô giáo'
                        : 'Dành cho ba mẹ'}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] leading-snug">
                        {card.title}
                      </h2>
                      <p className="text-sm font-semibold text-[#475569]">
                        {card.subtitle}
                      </p>
                    </div>

                    <div
                      className={`w-full py-3 px-4 rounded-2xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors ${card.btnBg}`}
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Unified Official Footer */}
        <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
      </div>
    </div>
  );
};
