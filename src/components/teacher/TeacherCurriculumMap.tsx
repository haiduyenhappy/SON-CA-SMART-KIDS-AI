import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Compass, Lightbulb, MonitorPlay, Play, ShieldCheck, Sparkles } from 'lucide-react';
import type { ActivityItem, AgeGroup, DevDomain } from '../../types/app';
import { AGE_STAGE_OVERVIEWS, CURRICULUM_KNOWLEDGE_MAP, getWorldMeta } from '../../data';
import { AGE_LABELS, DIFFICULTY_LABELS, DOMAIN_LABELS } from '../../utils/storage';

interface TeacherCurriculumMapProps {
  allActivities: ActivityItem[];
  initialAgeGroup: AgeGroup;
  onLaunchActivity: (activity: ActivityItem, queue?: ActivityItem[], presentation?: boolean) => void;
}

export const TeacherCurriculumMap: React.FC<TeacherCurriculumMapProps> = ({
  allActivities,
  initialAgeGroup,
  onLaunchActivity,
}) => {
  const [selectedAge, setSelectedAge] = useState<AgeGroup>(initialAgeGroup);
  const [domainFilter, setDomainFilter] = useState<DevDomain | 'all'>('all');

  const stageInfo = AGE_STAGE_OVERVIEWS[selectedAge];

  const activityById = useMemo(() => {
    const map = new Map<string, ActivityItem>();
    for (const a of allActivities) map.set(a.id, a);
    return map;
  }, [allActivities]);

  const ageActivitiesCount = useMemo(
    () => allActivities.filter((a) => a.ageGroups.includes(selectedAge)).length,
    [allActivities, selectedAge]
  );

  const visibleGroups = useMemo(() => {
    return CURRICULUM_KNOWLEDGE_MAP.filter(
      (g) => g.ageGroup === selectedAge && (domainFilter === 'all' || g.domain === domainFilter)
    );
  }, [selectedAge, domainFilter]);

  return (
    <div className="space-y-6">
      {/* Age Stage Selector & Pedagogical Orientation */}
      <div className="toy-surface rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#15803D]">
              Chuẩn Chương trình Giáo dục Mầm non Việt Nam · Không dạy trước chương trình lớp Một
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A] mt-0.5">
              Bản đồ kiến thức & kỹ năng theo từng độ tuổi (3–6 tuổi)
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#E6F4FF] rounded-2xl border border-[#BAE6FD] shrink-0">
            {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
              <button
                key={age}
                type="button"
                onClick={() => setSelectedAge(age)}
                className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedAge === age
                    ? 'bg-white text-[#0369A1] shadow-[0_2px_0_0_#7DD3FC]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {AGE_LABELS[age]}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Summary & Boundaries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-[#E2E8F0]">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="flex items-center gap-2 text-base font-display font-bold text-[#0C4A6E]">
              <BookOpenCheck className="w-5 h-5 text-[#0284C7] shrink-0" />
              <span>{stageInfo.title}</span>
            </div>
            <p className="text-sm font-semibold text-[#475569] leading-relaxed">
              {stageInfo.subtitle}
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-[#334155]">
              {stageInfo.pedagogicalPrinciples.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#16A34A] font-bold">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Nguyên tắc bảo vệ tâm thế mầm non</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#166534] leading-relaxed">
                {stageInfo.boundariesNote}
              </p>
            </div>
            <div className="pt-2 border-t border-[#BBF7D0] text-xs font-bold text-[#15803D] tabular-nums">
              Hiện có {ageActivitiesCount} hoạt động tương tác phù hợp cho {AGE_LABELS[selectedAge]}
            </div>
          </div>
        </div>

        {/* Domain Filter Row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
              domainFilter === 'all'
                ? 'bg-[#0284C7] text-white'
                : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E0F2FE]'
            }`}
          >
            Tất cả 5 trụ cột ({CURRICULUM_KNOWLEDGE_MAP.filter((g) => g.ageGroup === selectedAge).length})
          </button>
          {(
            [
              'toan_hoc',
              'ngon_ngu',
              'tu_duy',
              'kham_pha_khoa_hoc',
              'ky_nang_lop_mot',
            ] as DevDomain[]
          ).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomainFilter(d)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                domainFilter === d
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E0F2FE]'
              }`}
            >
              {DOMAIN_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      {/* Knowledge Group Cards (Full 8 Pedagogical Fields + Playable Links) */}
      <div className="space-y-5">
        {visibleGroups.map((group) => {
          const world = getWorldMeta(group.worldId);
          const linkedActivities = group.linkedActivityIds
            .map((id) => activityById.get(id))
            .filter((a): a is ActivityItem => Boolean(a));
          const domainCountForAge = allActivities.filter(
            (a) => a.ageGroups.includes(selectedAge) && a.domain === group.domain
          ).length;

          return (
            <article
              key={group.id}
              className="toy-surface rounded-[28px] p-5 sm:p-6 space-y-4"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-2xl ${world.bgSoft} border-2 border-white shadow-xs flex items-center justify-center text-2xl shrink-0`}
                  >
                    {group.illustrationEmoji}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
                      <span className={world.accentText}>{DOMAIN_LABELS[group.domain]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{world.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>Mức độ: {DIFFICULTY_LABELS[group.difficulty]}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-display font-bold text-[#0F172A] mt-0.5">
                      {group.title}
                    </h3>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#0369A1] shrink-0 tabular-nums">
                  {domainCountForAge} hoạt động trong kho
                </span>
              </div>

              {/* Structured 8-Field Pedagogical Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                <div className="bg-[#F8FAFC] rounded-2xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#0369A1]">Mục đích giáo dục</div>
                  <p className="font-semibold text-[#1E293B] leading-relaxed">{group.educationalGoal}</p>
                </div>

                <div className="bg-[#F8FAFC] rounded-2xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#0369A1]">Nội dung cốt lõi</div>
                  <p className="font-semibold text-[#1E293B] leading-relaxed">{group.coreContent}</p>
                </div>

                <div className="bg-[#F0F9FF] rounded-2xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#0369A1]">Dạng hoạt động & Hình ảnh minh họa</div>
                  <p className="font-semibold text-[#1E293B]">
                    <strong>Hình thức:</strong> {group.interactionModes}
                  </p>
                  <p className="text-xs font-semibold text-[#475569] mt-1">
                    <strong>Minh họa trực quan:</strong> {group.illustrationCue}
                  </p>
                </div>

                <div className="bg-[#FFFBEB] rounded-2xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#B45309] flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Lời hướng dẫn & Gợi ý nhẹ nhàng</span>
                  </div>
                  <p className="font-semibold text-[#1E293B]">“{group.sampleVoiceInstruction}”</p>
                  <p className="text-xs font-semibold text-[#92400E] mt-1">
                    <strong>Gợi ý khi bé cần hỗ trợ:</strong> {group.gentleHint}
                  </p>
                </div>
              </div>

              {/* Offline Real-World Continuation */}
              <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3.5 flex items-start gap-2.5 text-sm">
                <Sparkles className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-[#15803D] block">
                    Hoạt động trải nghiệm tiếp nối ngoài màn hình
                  </span>
                  <p className="font-semibold text-[#166534] leading-relaxed">
                    {group.offlineExtension}
                  </p>
                </div>
              </div>

              {/* Direct Playable Activity Links */}
              {linkedActivities.length > 0 && (
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#475569]">
                    <Compass className="w-4 h-4 text-[#0284C7]" />
                    <span>Hoạt động tương tác tiêu biểu thuộc nhóm kiến thức này:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {linkedActivities.map((act) => (
                      <div
                        key={act.id}
                        className="bg-white border border-[#E2E8F0] rounded-2xl p-3 flex flex-col justify-between gap-2.5"
                      >
                        <div className="font-display font-bold text-sm text-[#0F172A] leading-snug">
                          {act.title}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLaunchActivity(act, linkedActivities, false)}
                            className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold text-xs cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Chơi thử
                          </button>
                          <button
                            type="button"
                            onClick={() => onLaunchActivity(act, linkedActivities, true)}
                            className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                          >
                            <MonitorPlay className="w-3.5 h-3.5" />
                            Trình chiếu
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
