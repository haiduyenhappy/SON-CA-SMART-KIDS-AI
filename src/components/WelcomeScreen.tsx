import React from 'react';
import { ArrowRight, Sparkles, Volume2 } from 'lucide-react';
import type { BrandProfile, InclusiveSettings } from '../types/app';
import { SonCaLogo } from './SonCaLogo';
import { SonCaMascot } from './SonCaMascot';
import { TeacherCompanion } from './TeacherCompanion';
import { playTapSound, speakText, stopSpeaking } from '../utils/audio';

interface WelcomeScreenProps {
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  onStartExplore: () => void;
  onSkip: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  brand,
  inclusive,
  onStartExplore,
  onSkip,
}) => {
  const handlePlayGreeting = () => {
    playTapSound(inclusive.musicEffectsEnabled);
    speakText(brand.greetingSpeech, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: 'greeting',
      customAudioDataUrl: brand.teacherGreetingAudioUrl,
    });
  };

  const handleEnter = () => {
    playTapSound(inclusive.musicEffectsEnabled);
    stopSpeaking();
    onStartExplore();
  };

  const handleQuickSkip = () => {
    stopSpeaking();
    onSkip();
  };

  return (
    <div className="min-h-screen relative z-20 flex items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-4xl toy-surface rounded-[36px] p-6 sm:p-10 relative overflow-hidden border-[3px] border-white">
        {/* Soft brand-colored corner glow accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#328A80]/12 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-[#F5C76B]/22 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-12 w-40 h-40 rounded-full bg-[#F4B6C5]/18 blur-2xl"
        />

        {/* Top Row: Quick Skip Button */}
        <div className="relative flex items-center justify-between gap-3 mb-5">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#256F67]">
            <Sparkles className="w-4 h-4 text-[#D4952E]" />
            <span>Ngôi làng học tập kỳ diệu</span>
          </div>
          <button
            type="button"
            onClick={handleQuickSkip}
            className="text-xs sm:text-sm font-bold text-[#64748B] hover:text-[#256F67] underline underline-offset-4 cursor-pointer px-2 py-1"
          >
            Bỏ qua màn hình chào mừng
          </button>
        </div>

        {/* Center Identity Header */}
        <div className="relative text-center space-y-3 mb-6 sm:mb-8">
          <div className="flex justify-center">
            <SonCaLogo
              size="xl"
              customLogoDataUrl={brand.customLogoDataUrl}
              className="drop-shadow-md"
            />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#21635B] tracking-tight">
              {brand.appName}
            </h1>
            <p className="text-lg sm:text-2xl font-display font-bold text-[#B47412]">
              {brand.appVietnameseTitle}
            </p>
            <p className="text-sm sm:text-base font-bold text-[#328A80]">
              {brand.tagline}
            </p>
          </div>

          {/* Exact Author, School & Locality Attribution */}
          <div className="pt-2 space-y-0.5 text-xs sm:text-sm font-bold text-[#475569]">
            <p>Kiến tạo bởi cô {brand.authorShortName}.</p>
            <p>{brand.schoolName}.</p>
            <p>{brand.locality}.</p>
          </div>
        </div>

        {/* Chim Sơn Ca Waving + Speech Card */}
        <div className="relative bg-gradient-to-br from-[#FFF5E1] via-white to-[#EAF7F5] border-2 border-[#328A80]/20 rounded-[28px] p-4 sm:p-6 mb-6 space-y-4">
          <SonCaMascot
            mood="chao"
            message={`“${brand.greetingSpeech}”`}
            onSpeak={handlePlayGreeting}
            size="lg"
            reduceMotion={inclusive.reduceMotion}
            customMascotDataUrl={brand.customMascotDataUrl}
            compact
          />

          <div className="pt-3 border-t border-[#F5C76B]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <TeacherCompanion brand={brand} size="sm" compact />
            <button
              type="button"
              onClick={handlePlayGreeting}
              className="toy-btn-warm min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-[#6E450A] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              Nghe lời chào của Sơn Ca
            </button>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleEnter}
            className="toy-btn-primary w-full sm:w-auto min-h-[60px] inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl text-white font-display font-bold text-xl sm:text-2xl cursor-pointer whitespace-nowrap"
          >
            <span>Bé bắt đầu khám phá</span>
            <ArrowRight className="w-6 h-6 shrink-0" />
          </button>
        </div>

        {/* Educational Philosophy */}
        <p className="relative text-center text-xs sm:text-sm font-semibold text-[#64748B] mt-6">
          {brand.philosophy}
        </p>
      </div>
    </div>
  );
};
