import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Sparkles } from 'lucide-react';
import type {
  ActivityItem,
  ChildProfile,
  DifficultyLevel,
  InclusiveSettings,
  WorldId,
} from '../types/app';
import { ADVENTURE_META, WORLDS, getWorldMeta } from '../data';
import {
  AGE_LABELS,
  DIFFICULTY_LABELS,
  buildRecommendedActivities,
  recommendDifficultyForChild,
} from '../utils/storage';
import { SonCaMascot } from '../components/SonCaMascot';
import { WorldIllustration3D } from '../components/WorldIllustration3D';

interface WorldsHubViewProps {
  activeChild: ChildProfile;
  allActivities: ActivityItem[];
  showEnglishWorld: boolean;
  selectedWorldId: WorldId | null;
  inclusive: InclusiveSettings;
  onSelectWorld: (worldId: WorldId | null) => void;
  onStartActivity: (activity: ActivityItem, queue?: ActivityItem[]) => void;
  onSpeakText: (text: string) => void;
}

export const WorldsHubView: React.FC<WorldsHubViewProps> = ({
  activeChild,
  allActivities,
  showEnglishWorld,
  selectedWorldId,
  inclusive,
  onSelectWorld,
  onStartActivity,
  onSpeakText,
}) => {
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [showAllAges, setShowAllAges] = useState(false);

  const visibleWorlds = useMemo(
    () => WORLDS.filter((w) => showEnglishWorld || w.id !== 9),
    [showEnglishWorld]
  );

  const completedIds = useMemo(
    () => new Set(activeChild.records.map((r) => r.activityId)),
    [activeChild.records]
  );

  const recommendedLevel = useMemo(
    () => recommendDifficultyForChild(activeChild),
    [activeChild]
  );

  const recommendedList = useMemo(
    () => buildRecommendedActivities(activeChild, allActivities, showEnglishWorld),
    [activeChild, allActivities, showEnglishWorld]
  );

  // --- INSIDE A SPECIFIC WORLD ---
  if (selectedWorldId !== null) {
    const world = getWorldMeta(selectedWorldId);
    const worldActivities = allActivities.filter((a) => {
      if (a.worldId !== selectedWorldId) return false;
      if (!showAllAges && !a.ageGroups.includes(activeChild.ageGroup)) return false;
      if (levelFilter !== 'all' && a.difficulty !== levelFilter) return false;
      return true;
    });

    // Special presentation for World 12: 10 Integrated Multi-Stage Adventures
    if (selectedWorldId === 12) {
      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectWorld(null)}
              className="toy-btn-soft min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm text-[#334155] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Về bản đồ 12 Thế giới
            </button>
            <span className="text-sm font-bold text-[#64748B]">
              10 Chuyến phiêu lưu tích hợp · {AGE_LABELS[activeChild.ageGroup]}
            </span>
          </div>

          <div
            className={`toy-surface rounded-[32px] p-5 sm:p-6 ${world.bgSoft} grid grid-cols-1 md:grid-cols-12 gap-5 items-center`}
          >
            <div className="md:col-span-7 space-y-2">
              <p className="text-xs sm:text-sm font-bold text-[#A16207]">
                Thế giới 12 · {world.symbolName}
              </p>
              <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#0F172A]">
                {world.name}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#475569] leading-relaxed">
                Mỗi chuyến phiêu lưu gồm 3 chặng nối tiếp nhau thành một câu chuyện trọn vẹn giúp bé vận dụng Toán, Ngôn ngữ, Khoa học và Nghệ thuật!
              </p>
            </div>
            <div className="md:col-span-5">
              <WorldIllustration3D
                world={world}
                className="h-44 sm:h-52"
                reduceMotion={inclusive.reduceMotion}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ADVENTURE_META.map((adv) => {
              const stages = allActivities
                .filter((a) => a.adventureGroupId === adv.id)
                .sort((a, b) => (a.adventureStageNumber ?? 0) - (b.adventureStageNumber ?? 0));
              const doneCount = stages.filter((s) => completedIds.has(s.id)).length;
              return (
                <div
                  key={adv.id}
                  className="toy-surface rounded-[28px] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start gap-3.5 mb-2.5">
                      <div className="w-14 h-14 rounded-2xl bg-[#FEF9C3] border-2 border-white shadow-xs flex items-center justify-center text-3xl shrink-0">
                        {adv.emoji}
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-xl text-[#0F172A]">
                          {adv.title}
                        </h2>
                        <p className="text-xs font-bold text-[#A16207] tabular-nums">
                          Đã hoàn thành {doneCount} / {stages.length} chặng
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-[#475569] mb-4">{adv.summary}</p>
                    <div className="space-y-2 mb-4">
                      {stages.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onStartActivity(st, stages)}
                          className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-2xl bg-[#FFFDF7] hover:bg-[#FEF9C3] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#334155] transition-colors cursor-pointer"
                        >
                          <span className="truncate">{st.title.split('–')[1]?.trim() || st.title}</span>
                          {completedIds.has(st.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                          ) : (
                            <Play className="w-4 h-4 text-[#CA8A04] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {stages[0] && (
                    <button
                      type="button"
                      onClick={() => onStartActivity(stages[0], stages)}
                      className="toy-btn-warm w-full min-h-[52px] py-3 px-4 rounded-2xl text-[#78350F] font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Bắt đầu chuyến phiêu lưu
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectWorld(null)}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm text-[#334155] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Về bản đồ 12 Thế giới
          </button>

          {/* Filter by Difficulty Level */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#E6F4FF] rounded-2xl border border-[#BAE6FD]">
              {(
                [
                  { id: 'all', label: 'Tất cả mức độ' },
                  { id: 'lam_quen', label: 'Bé làm quen' },
                  { id: 'kham_pha', label: 'Bé khám phá' },
                  { id: 'thu_suc', label: 'Bé thử sức' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLevelFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    levelFilter === tab.id
                      ? 'bg-white text-[#0369A1] shadow-[0_2px_0_0_#7DD3FC]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAllAges((v) => !v)}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                showAllAges
                  ? 'bg-[#E0F2FE] border-[#38BDF8] text-[#0369A1]'
                  : 'toy-btn-soft text-[#475569]'
              }`}
            >
              {showAllAges ? 'Đang hiện mọi độ tuổi' : `Lọc: ${AGE_LABELS[activeChild.ageGroup]}`}
            </button>
          </div>
        </div>

        {/* 3D World Showcase Banner */}
        <div
          className={`toy-surface rounded-[32px] p-5 sm:p-6 ${world.bgSoft} grid grid-cols-1 md:grid-cols-12 gap-5 items-center`}
        >
          <div className="md:col-span-7 space-y-2">
            <div className="text-xs sm:text-sm font-bold text-[#475569] tabular-nums">
              Thế giới {world.id} · Biểu tượng: {world.symbolName} · {worldActivities.length} hoạt động sẵn sàng
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#0F172A]">
              {world.name}
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#475569] max-w-2xl leading-relaxed">
              {world.tagline}
            </p>
          </div>
          <div className="md:col-span-5">
            <WorldIllustration3D
              world={world}
              className="h-44 sm:h-52"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
        </div>

        {/* Activity Cards Grid */}
        {worldActivities.length === 0 ? (
          <div className="toy-surface rounded-[28px] p-8 text-center space-y-4">
            <p className="font-display font-bold text-xl text-[#334155]">
              Chưa có hoạt động ở bộ lọc này cho {AGE_LABELS[activeChild.ageGroup]}.
            </p>
            <button
              type="button"
              onClick={() => {
                setLevelFilter('all');
                setShowAllAges(true);
              }}
              className="toy-btn-primary min-h-[48px] px-6 py-3 rounded-2xl text-white font-display font-bold text-base cursor-pointer"
            >
              Xem toàn bộ hoạt động của thế giới này
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {worldActivities.map((act) => {
              const isDone = completedIds.has(act.id);
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onStartActivity(act, worldActivities)}
                  className={`group toy-island text-left bg-white rounded-[26px] p-5 border-2 flex flex-col justify-between cursor-pointer ${
                    isDone ? 'border-[#86EFAC]' : 'border-white hover:border-[#7DD3FC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#64748B] mb-2">
                      <span className="truncate">{act.topic}</span>
                      <span className="shrink-0">{DIFFICULTY_LABELS[act.difficulty]}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                      {act.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#64748B] mt-2 line-clamp-2">
                      {act.educationalGoal}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#64748B]">
                      {isDone ? 'Bé đã khám phá ✓' : 'Sẵn sàng trải nghiệm'}
                    </span>
                    <span
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-display font-bold text-white shadow-[0_3px_0_0_rgba(15,23,42,0.2)] ${world.accentBg} whitespace-nowrap`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Chơi ngay
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- VILLAGE MAP OF ALL 12 WORLDS ---
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Chim Sơn Ca Adaptive Guidance */}
      <SonCaMascot
        mood="quan_sat"
        message={`Chào ${activeChild.name}! Sơn Ca gợi ý mức "${DIFFICULTY_LABELS[recommendedLevel]}" cho bé hôm nay. Bé chọn một trong ${visibleWorlds.length} thế giới kỳ diệu dưới đây để bắt đầu nhé!`}
        onSpeak={() =>
          onSpeakText(
            `Chào ${activeChild.name}! Bé hãy chọn một thế giới học tập yêu thích để cùng Sơn Ca khám phá nhé!`
          )
        }
        size="md"
        reduceMotion={inclusive.reduceMotion}
      />

      {/* Recommended Next Activities tailored to Child */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#D97706]" />
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A]">
              Gợi ý hoạt động tiếp theo cho {activeChild.name}
            </h2>
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#64748B]">
            {AGE_LABELS[activeChild.ageGroup]} · Mức đề xuất: {DIFFICULTY_LABELS[recommendedLevel]}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendedList.slice(0, 3).map((act) => {
            const w = getWorldMeta(act.worldId);
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onStartActivity(act, recommendedList)}
                className={`toy-island text-left rounded-[26px] p-4 sm:p-5 border-2 border-white ${w.bgSoft} flex items-center justify-between gap-3 cursor-pointer`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#475569] truncate">
                    {w.shortName} · {DIFFICULTY_LABELS[act.difficulty]}
                  </div>
                  <div className="font-display font-bold text-base sm:text-lg text-[#0F172A] truncate mt-0.5">
                    {act.title}
                  </div>
                </div>
                <span
                  className={`w-12 h-12 rounded-2xl ${w.accentBg} text-white shadow-[0_4px_0_0_rgba(15,23,42,0.2)] flex items-center justify-center shrink-0`}
                >
                  <Play className="w-5 h-5 fill-current" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 12 Worlds 3D Village Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
            Ngôi làng 12 Thế giới học tập
          </h2>
          <span className="text-xs sm:text-sm font-semibold text-[#64748B] tabular-nums">
            {allActivities.filter((a) => showEnglishWorld || a.worldId !== 9).length} hoạt động tương tác
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleWorlds.map((world) => {
            const worldActs = allActivities.filter((a) => a.worldId === world.id);
            const doneInWorld = worldActs.filter((a) => completedIds.has(a.id)).length;
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => onSelectWorld(world.id)}
                className={`group toy-island text-left rounded-[28px] p-3.5 sm:p-4 border-2 border-white ${world.bgSoft} flex flex-col justify-between gap-3 cursor-pointer`}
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
                    <h3 className="text-lg sm:text-xl font-display font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                      {world.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#475569] line-clamp-2 leading-relaxed">
                      {world.tagline}
                    </p>
                  </div>
                </div>

                <div className="px-1 pt-2 border-t border-white/75 flex items-center justify-between gap-2 text-xs font-bold">
                  <span className={`${world.accentText} tabular-nums`}>
                    {doneInWorld > 0 ? `Bé đã khám phá ${doneInWorld}` : 'Chạm để khám phá'}
                  </span>
                  <span
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-white shadow-[0_3px_0_0_rgba(15,23,42,0.2)] ${world.accentBg} whitespace-nowrap`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Mở thế giới
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
