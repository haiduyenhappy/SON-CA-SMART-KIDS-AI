import React from 'react';
import { BookHeart, FlaskConical, Heart, Home, Play, Sparkles, Sun } from 'lucide-react';
import type { ActivityItem, BrandProfile, ChildProfile } from '../types/app';
import { FAMILY_OFFSCREEN_IDEAS, getWorldMeta } from '../data';
import { AGE_LABELS, DOMAIN_LABELS } from '../utils/storage';
import { TeacherCompanion } from '../components/TeacherCompanion';
import { BrandFooter } from '../components/BrandFooter';

interface FamilyCornerViewProps {
  brand: BrandProfile;
  activeChild: ChildProfile;
  allActivities: ActivityItem[];
  onStartActivity: (activity: ActivityItem) => void;
  onOpenAbout?: () => void;
  onGoHome: () => void;
}

export const FamilyCornerView: React.FC<FamilyCornerViewProps> = ({
  brand,
  activeChild,
  allActivities,
  onStartActivity,
  onOpenAbout,
  onGoHome,
}) => {
  // Privacy rule: ONLY show activeChild's own journey — never other children!
  const recentRecords = [...activeChild.records].reverse().slice(0, 6);
  const independentRecords = activeChild.records.filter((r) => r.supportLevel === 'tu_thuc_hien');
  const practiceRecords = activeChild.records.filter((r) => r.supportLevel !== 'tu_thuc_hien');

  const familyStories = allActivities
    .filter((a) => a.worldId === 6 && a.interactionType === 'storybook')
    .slice(0, 3);

  const parentChildGames = allActivities
    .filter((a) => (a.worldId === 1 || a.worldId === 8 || a.worldId === 4) && a.ageGroups.includes(activeChild.ageGroup))
    .slice(0, 3);

  const offscreenForAge = FAMILY_OFFSCREEN_IDEAS.filter((idea) =>
    idea.ageGroups.includes(activeChild.ageGroup)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Header Banner */}
      <div className="toy-surface bg-gradient-to-r from-[#FFE4E6] via-[#FEF9C3] to-[#E0F2FE] border-2 border-white rounded-[32px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white shadow-[0_4px_0_0_#FECDD3] flex items-center justify-center text-4xl shrink-0">
            {activeChild.avatarEmoji}
          </div>
          <div>
            <p className="text-xs font-bold text-[#BE123C]">
              Gia đình cùng bé học vui · Riêng tư cho {activeChild.name}
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
              Hành trình của {activeChild.name} ({AGE_LABELS[activeChild.ageGroup]})
            </h1>
            <p className="text-sm font-semibold text-[#475569] mt-0.5">
              Thông tin ở đây chỉ hiển thị hành trình riêng của bé, tôn trọng tốc độ phát triển tự nhiên của con.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoHome}
          className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#881337] font-bold text-sm cursor-pointer whitespace-nowrap"
        >
          <Home className="w-4 h-4" />
          Về trang chủ
        </button>
      </div>

      {/* Teacher's Loving Note for Family */}
      <section className="toy-surface rounded-[28px] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#B44B6A] font-bold text-sm">
          <Heart className="w-5 h-5 fill-[#F4B6C5] text-[#D6748E]" />
          <span>Lời nhắn yêu thương của {brand.authorTitleName}</span>
        </div>
        <TeacherCompanion
          brand={brand}
          size="sm"
          contextLabel={`${brand.authorTitleName} · ${brand.schoolName}`}
          message={`“${activeChild.teacherNoteForFamily}”`}
        />
      </section>

      {/* 3-Column Overview: Today's Discoveries, Strengths, Gentle Practice */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#BAE6FD] rounded-3xl p-5 space-y-3">
          <h2 className="font-display font-bold text-xl text-[#0369A1]">
            Hôm nay bé đã khám phá gì?
          </h2>
          {recentRecords.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              Bé chưa hoàn thành hoạt động nào hôm nay. Ba mẹ cùng bé chọn một trò chơi vui bên dưới nhé!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {recentRecords.slice(0, 4).map((rec) => {
                const w = getWorldMeta(rec.worldId);
                return (
                  <li key={rec.id} className="bg-[#F0F9FF] rounded-2xl p-3">
                    <div className="text-xs font-bold text-[#0369A1]">
                      {w.emoji} {DOMAIN_LABELS[rec.domain]}
                    </div>
                    <div className="text-sm font-bold text-[#1E293B] mt-0.5">
                      {rec.activityTitle}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#BBF7D0] rounded-3xl p-5 space-y-3">
          <h2 className="font-display font-bold text-xl text-[#15803D]">
            Những điều bé đã làm được
          </h2>
          {independentRecords.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              Bé đang bắt đầu làm quen và rất hào hứng khám phá những điều mới mẻ!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {independentRecords.slice(-4).reverse().map((rec) => (
                <li key={rec.id} className="bg-[#F0FDF4] rounded-2xl p-3 text-sm font-semibold text-[#166534]">
                  ✨ Bé tự tin thực hiện: <strong>{rec.activityTitle}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#FDE68A] rounded-3xl p-5 space-y-3">
          <h2 className="font-display font-bold text-xl text-[#B45309]">
            Cùng bé luyện thêm nhẹ nhàng
          </h2>
          {practiceRecords.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              Bé đang tiến bộ đều đặn! Ba mẹ có thể cùng bé trò chuyện, kể chuyện và làm thí nghiệm ngoài màn hình để mở rộng thêm vốn sống cho con.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {practiceRecords.slice(-3).reverse().map((rec) => (
                <li key={rec.id} className="bg-[#FFFBEB] rounded-2xl p-3 text-sm font-semibold text-[#92400E]">
                  🌱 Ba mẹ chơi lại chậm rãi cùng bé: <strong>{rec.activityTitle}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Screen-Free Home Activities & Safe Home Experiments */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sun className="w-6 h-6 text-[#EA580C]" />
          <h2 className="text-2xl font-display font-bold text-[#1E293B]">
            Hoạt động không cần màn hình & Thí nghiệm vui tại nhà
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offscreenForAge.map((idea) => (
            <div
              key={idea.id}
              className="bg-white border-2 border-[#FED7AA] rounded-3xl p-5 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-4xl">{idea.emoji}</span>
                  <span className="text-xs font-bold text-[#C2410C]">{idea.duration}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#1E293B]">
                  {idea.title}
                </h3>
                <p className="text-xs font-bold text-[#64748B] mt-1">
                  Đồ vật có sẵn: {idea.materials}
                </p>
                <p className="text-sm font-semibold text-[#334155] mt-2 leading-relaxed">
                  {idea.steps}
                </p>
              </div>
              <div className="pt-2 border-t border-[#FFEDD5] space-y-1">
                <p className="text-xs font-bold text-[#21635B]">
                  Ý nghĩa: {idea.benefit}
                </p>
                <p className="text-[10px] font-semibold text-[#64748B]">
                  {brand.appName} – Học liệu của {brand.authorMaterialLabel}.
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Family Stories & Parent-Child Co-Play Games */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#FECDD3] rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <BookHeart className="w-5 h-5 text-[#E11D48]" />
            <h2 className="text-xl font-display font-bold text-[#1E293B]">
              Câu chuyện dành cho gia đình trước giờ ngủ
            </h2>
          </div>
          <div className="space-y-2.5">
            {familyStories.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onStartActivity(st)}
                className="w-full text-left p-3.5 rounded-2xl bg-[#FFF1F2] hover:bg-[#FFE4E6] flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm sm:text-base text-[#881337] truncate">
                    {st.title}
                  </div>
                  <div className="text-xs text-[#9F1239] truncate">{st.educationalGoal}</div>
                </div>
                <Play className="w-5 h-5 text-[#E11D48] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#BAE6FD] rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#0284C7]" />
            <h2 className="text-xl font-display font-bold text-[#1E293B]">
              Trò chơi ngắn ba mẹ cùng chơi với bé
            </h2>
          </div>
          <div className="space-y-2.5">
            {parentChildGames.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onStartActivity(g)}
                className="w-full text-left p-3.5 rounded-2xl bg-[#F0F9FF] hover:bg-[#E0F2FE] flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm sm:text-base text-[#0C4A6E] truncate">
                    {g.title}
                  </div>
                  <div className="text-xs text-[#0369A1] truncate">
                    Mở rộng ngoài màn hình: {g.offlineExtension}
                  </div>
                </div>
                <Sparkles className="w-5 h-5 text-[#0284C7] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
    </div>
  );
};
