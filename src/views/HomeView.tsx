import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flower2,
  HeartHandshake,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  ActivityItem,
  AgeGroup,
  BrandProfile,
  ChildProfile,
  InclusiveSettings,
  SonCaMood,
  WorldId,
} from '../types/app';
import { GENERATED_ASSETS, WORLDS } from '../data/worlds';
import { AGE_LABELS } from '../utils/storage';
import { SonCaMascot } from '../components/SonCaMascot';
import { WorldIllustration3D } from '../components/WorldIllustration3D';
import { BrandFooter } from '../components/BrandFooter';
import { playTapSound, type SpeechTone } from '../utils/audio';

interface HomeViewProps {
  brand: BrandProfile;
  activeChild: ChildProfile;
  childrenList: ChildProfile[];
  allActivities: ActivityItem[];
  showEnglishWorld: boolean;
  inclusive: InclusiveSettings;
  totalActivitiesCount: number;
  onSelectChild: (childId: string) => void;
  onChangeAgeGroup: (age: AgeGroup) => void;
  onSpeakGreeting: () => void;
  onSpeakText: (text: string, tone?: SpeechTone) => void;
  onOpenWorld: (worldId: WorldId) => void;
  onEnterExplore: () => void;
  onEnterGarden: () => void;
  onEnterTeacher: () => void;
  onEnterFamily: () => void;
  onEnterAbout: () => void;
  onReplayWelcome: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  brand,
  activeChild,
  childrenList,
  allActivities,
  showEnglishWorld,
  inclusive,
  totalActivitiesCount,
  onSelectChild,
  onChangeAgeGroup,
  onSpeakGreeting,
  onSpeakText,
  onOpenWorld,
  onEnterExplore,
  onEnterGarden,
  onEnterTeacher,
  onEnterFamily,
  onEnterAbout,
  onReplayWelcome,
}) => {
  const [heroMood, setHeroMood] = useState<SonCaMood>('chao');
  const [heroMessage, setHeroMessage] = useState(`“${brand.greetingSpeech}”`);
  const [heroImgFallback, setHeroImgFallback] = useState(false);

  React.useEffect(() => {
    setHeroMessage(`“${brand.greetingSpeech}”`);
  }, [brand.greetingSpeech]);

  const visibleWorlds = useMemo(
    () => WORLDS.filter((w) => showEnglishWorld || w.id !== 9),
    [showEnglishWorld]
  );

  const completedIds = useMemo(
    () => new Set(activeChild.records.map((r) => r.activityId)),
    [activeChild.records]
  );

  const handleHeroMoodAction = (
    nextMood: SonCaMood,
    spokenText: string,
    tone: SpeechTone = 'greeting'
  ) => {
    playTapSound(inclusive.musicEffectsEnabled);
    setHeroMood(nextMood);
    setHeroMessage(`“${spokenText}”`);
    onSpeakText(spokenText, tone);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 sm:space-y-12">
      {/* ============================================================
          SECTION 1: MAGICAL 3D LEARNING VILLAGE HERO STAGE
         ============================================================ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* Left: Welcome Headline, Interactive 3D Chim Sơn Ca, Age Picker & Primary CTA */}
        <div className="lg:col-span-6 toy-surface rounded-[32px] p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-bold text-[#328A80]">
                {brand.tagline}
              </p>
              <button
                type="button"
                onClick={onReplayWelcome}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#B47412] hover:text-[#8F5B0D] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Màn hình chào mừng
              </button>
            </div>

            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#21635B] leading-tight">
              {brand.appVietnameseTitle}
            </h1>

            {/* Expressive 3D Chim Sơn Ca thông thái with Interactive Gestures */}
            <SonCaMascot
              mood={heroMood}
              message={heroMessage}
              onSpeak={() => {
                setHeroMood('chao');
                setHeroMessage(`“${brand.greetingSpeech}”`);
                onSpeakGreeting();
              }}
              onMoodAction={handleHeroMoodAction}
              size="lg"
              reduceMotion={inclusive.reduceMotion}
              customMascotDataUrl={brand.customMascotDataUrl}
              compact
            />

            {/* Child Profile Switcher */}
            <div className="pt-2 border-t border-[#EFE7D8]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#64748B]">Bạn nhỏ đang khám phá:</span>
                {activeChild.isSample && (
                  <span className="text-xs font-semibold text-[#B47412]">
                    Đang dùng dữ liệu mẫu (cô có thể xóa trong {brand.teacherCornerName})
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {childrenList.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => onSelectChild(child.id)}
                    className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      child.id === activeChild.id
                        ? 'bg-[#328A80] text-white shadow-[0_4px_0_0_#21635B]'
                        : 'toy-btn-soft text-[#334155]'
                    }`}
                  >
                    <span className="text-xl">{child.avatarEmoji}</span>
                    <span>{child.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Age Group Selector */}
            <div>
              <span className="block text-xs font-bold text-[#64748B] mb-2">
                Chọn độ tuổi phù hợp với bé:
              </span>
              <div className="grid grid-cols-3 gap-2 p-1.5 bg-[#EAF7F5] rounded-2xl border border-[#328A80]/25">
                {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => onChangeAgeGroup(age)}
                    className={`min-h-[44px] py-2 px-2 rounded-xl text-xs sm:text-sm font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeChild.ageGroup === age
                        ? 'bg-white text-[#21635B] shadow-[0_3px_0_0_rgba(50,138,128,0.28)]'
                        : 'text-[#475569] hover:text-[#21635B]'
                    }`}
                  >
                    {AGE_LABELS[age]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tactile 3D Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onEnterExplore}
              className="toy-btn-primary flex-1 min-h-[56px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-white font-display font-bold text-lg sm:text-xl cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-6 h-6 shrink-0" />
              Bé bắt đầu khám phá
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                setHeroMood('chao');
                setHeroMessage(`“${brand.greetingSpeech}”`);
                onSpeakGreeting();
              }}
              className="toy-btn-warm min-h-[56px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-[#6E450A] font-display font-bold text-base cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-5 h-5 shrink-0" />
              Nghe lời chào
            </button>
          </div>
        </div>

        {/* Right: 3D Panoramic Magical Learning Village Diorama */}
        <div className="lg:col-span-6 relative rounded-[32px] overflow-hidden border-[3px] border-white shadow-[0_18px_36px_-12px_rgba(50,138,128,0.28),0_6px_0_0_rgba(50,138,128,0.2)] min-h-[320px] sm:min-h-[380px] bg-gradient-to-br from-[#D9F3EE] via-[#FFF5E1] to-[#EFEAFA]">
          <img
            src={heroImgFallback ? GENERATED_ASSETS.villageHeroClassic : GENERATED_ASSETS.villageHero}
            alt="Ngôi làng học tập 3D kỳ diệu SON CA SMART KIDS AI với Lâu đài chữ số, Cây chữ cái và Cầu vồng"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFallback(true)}
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/50 rounded-[32px]" />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#133A35]/88 via-[#133A35]/50 to-transparent p-5 sm:p-7 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#F5C76B]">
                {brand.schoolName} · {brand.authorTitleName}
              </p>
              <p className="font-display font-bold text-2xl sm:text-3xl leading-tight mt-0.5">
                Ngôi làng 12 Thế giới kỳ diệu
              </p>
              <p className="text-xs sm:text-sm text-white/95 font-semibold mt-1 tabular-nums">
                {totalActivitiesCount} hoạt động tương tác · Khu vườn trưởng thành: {activeChild.garden.length} mầm xanh
              </p>
            </div>
            <button
              type="button"
              onClick={onEnterGarden}
              className="toy-btn-warm min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-[#6E450A] font-display font-bold text-sm sm:text-base shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Flower2 className="w-5 h-5" />
              Thăm vườn của bé
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: INTERACTIVE 12 LEARNING WORLDS VILLAGE MAP
         ============================================================ */}
      <section aria-label="Bản đồ Ngôi làng 12 Thế giới khám phá" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#328A80]">
              Ngôi làng học tập kỳ diệu · Chạm vào bất kỳ thế giới nào để cùng Chim Sơn Ca khám phá
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#21635B] mt-0.5">
              12 Thế giới khám phá dành cho {activeChild.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onEnterExplore}
            className="toy-btn-soft min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold text-[#256F67] self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Xem gợi ý riêng cho bé
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleWorlds.map((world) => {
            const worldActs = allActivities.filter((a) => a.worldId === world.id);
            const doneCount = worldActs.filter((a) => completedIds.has(a.id)).length;

            return (
              <button
                key={world.id}
                type="button"
                onClick={() => onOpenWorld(world.id)}
                className={`group toy-island text-left rounded-[28px] p-3.5 sm:p-4 border-2 border-white ${world.bgSoft} flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#328A80]`}
              >
                <div className="space-y-3">
                  <WorldIllustration3D
                    world={world}
                    className="h-36 sm:h-40"
                    reduceMotion={inclusive.reduceMotion}
                  />

                  <div className="px-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#475569] tabular-nums">
                      <span className="truncate">
                        Thế giới {world.id} · {world.symbolName}
                      </span>
                      <span className="shrink-0">{worldActs.length} bài</span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-display font-bold text-[#0F172A] group-hover:text-[#328A80] transition-colors leading-snug">
                      {world.name}
                    </h3>

                    <p className="text-xs sm:text-sm font-semibold text-[#475569] line-clamp-2 leading-relaxed">
                      {world.tagline}
                    </p>
                  </div>
                </div>

                <div className="px-1 pt-2 border-t border-white/75 flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${world.accentText} tabular-nums`}>
                    {doneCount > 0 ? `Đã khám phá ${doneCount}` : 'Sẵn sàng chơi'}
                  </span>
                  <span
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-display font-bold text-white shadow-[0_3px_0_0_rgba(15,23,42,0.22)] ${world.accentBg} whitespace-nowrap`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Khám phá
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          SECTION 3: THREE COMPANION PAVILIONS (CHILD · CÔ NHUNG · FAMILY)
         ============================================================ */}
      <section aria-label="Ba khu vực đồng hành cùng bé" className="space-y-4">
        <div>
          <p className="text-xs sm:text-sm font-bold text-[#64748B]">
            {brand.philosophy}
          </p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#21635B] mt-0.5">
            Ba khu vực đồng hành cùng bé lớn khôn
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. BÉ CÙNG KHÁM PHÁ */}
          <button
            type="button"
            onClick={onEnterExplore}
            className="group toy-island text-left bg-gradient-to-b from-[#EAF7F5] via-[#FFFBF2] to-white border-2 border-white rounded-[30px] p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#43A79B] to-[#328A80] text-white flex items-center justify-center mb-4 shadow-[0_5px_0_0_#21635B]">
                <Compass className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-display font-bold text-[#21635B] mb-2">
                BÉ CÙNG KHÁM PHÁ
              </h3>
              <p className="text-sm sm:text-base font-semibold text-[#475569] leading-relaxed">
                Lộ trình gợi ý riêng cho {AGE_LABELS[activeChild.ageGroup]} với trò chơi tương tác, thí nghiệm STEM, truyện kể, nghệ thuật và Robot thông thái cùng Chim Sơn Ca.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 font-display font-bold text-base text-[#328A80] group-hover:gap-3 transition-all">
              Vào góc khám phá của bé
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>

          {/* 2. GÓC HỌC LIỆU CỦA CÔ NHUNG */}
          <button
            type="button"
            onClick={onEnterTeacher}
            className="group toy-island text-left bg-gradient-to-b from-[#FFF5E1] via-[#FFFDF7] to-white border-2 border-white rounded-[30px] p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#FBE09B] to-[#F5C76B] text-[#6E450A] flex items-center justify-center mb-4 shadow-[0_5px_0_0_#C4902F]">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-display font-bold text-[#8F5B0D] mb-2">
                {brand.teacherCornerName.toUpperCase()}
              </h3>
              <p className="text-sm sm:text-base font-semibold text-[#475569] leading-relaxed">
                “{brand.teacherCornerSubtitle}” — Kho học liệu, tự sáng tạo trò chơi, trợ lý AI, phiếu ghi nhận hành trình và ghi chú tiến bộ của từng bé.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 font-display font-bold text-base text-[#B47412] group-hover:gap-3 transition-all">
              Mở {brand.teacherCornerName}
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>

          {/* 3. GIA ĐÌNH CÙNG BÉ */}
          <button
            type="button"
            onClick={onEnterFamily}
            className="group toy-island text-left bg-gradient-to-b from-[#FCE7EE] via-[#FFF6F8] to-white border-2 border-white rounded-[30px] p-6 flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#F9CCD7] to-[#F4B6C5] text-[#8A2C49] flex items-center justify-center mb-4 shadow-[0_5px_0_0_#C6788E]">
                <HeartHandshake className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-display font-bold text-[#8A2C49] mb-2">
                GIA ĐÌNH CÙNG BÉ
              </h3>
              <p className="text-sm sm:text-base font-semibold text-[#475569] leading-relaxed">
                Xem hôm nay bé đã khám phá gì, đọc lời nhắn yêu thương của cô và cùng bé chơi thí nghiệm vui, đọc truyện trước giờ ngủ tại nhà.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 font-display font-bold text-base text-[#B44B6A] group-hover:gap-3 transition-all">
              Đồng hành cùng bé tại nhà
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </div>
      </section>

      {/* Official Brand Footer */}
      <BrandFooter brand={brand} onOpenAbout={onEnterAbout} />
    </div>
  );
};
