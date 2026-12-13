import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Heart,
  Home,
  KeyRound,
  LogOut,
  MessageCircleHeart,
  Palette,
  Play,
  Send,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ActivityItem,
  ArtworkItem,
  AssignedActivity,
  BrandProfile,
  ChildProfile,
  DevelopmentalArea8,
  FamilyHomeLogRecord,
  FamilyMessageRecord,
  TeacherObservation,
  WorldId,
} from '../types/app';
import { getWorldMeta } from '../data/worlds';
import {
  AGE_LABELS,
  ASSESSMENT_LEVEL_META,
  DEV_AREA_8_LABELS,
  DOMAIN_LABELS,
  FAMILY_MESSAGE_CATEGORY_LABELS,
  mapWorldToDevArea8,
} from '../utils/storage';
import { SonCaLogo } from '../components/SonCaLogo';
import { BrandFooter } from '../components/BrandFooter';

export type FamilyTabId = 'home' | 'journey' | 'home_play' | 'messages' | 'artworks';

interface FamilyCornerViewProps {
  brand: BrandProfile;
  authUser: User | null;
  /** Strictly ONLY children verified & linked to this family */
  linkedChildren: ChildProfile[];
  selectedChildId: string;
  onSelectChild: (id: string) => void;
  allActivities: ActivityItem[];
  assignments: AssignedActivity[];
  /** Strictly ONLY observations with sharedWithFamily === true */
  sharedObservations: TeacherObservation[];
  messages: FamilyMessageRecord[];
  familyLogs: FamilyHomeLogRecord[];
  /** Strictly ONLY artworks with sharedWithFamily !== false */
  sharedArtworks: ArtworkItem[];
  onStartActivityForChild: (activity: ActivityItem, assignment?: AssignedActivity) => void;
  onSendFamilyMessage: (childId: string, content: string) => void;
  onLogFamilyHomeActivity: (payload: {
    childId: string;
    activityTitle: string;
    worldId?: WorldId;
    reflectionNote: string;
  }) => void;
  onLinkAnotherCode: () => void;
  onOpenAudioSettings?: () => void;
  onOpenAbout: () => void;
  onExitSpace: () => void;
}

const OFFSCREEN_HOME_IDEAS: {
  id: string;
  title: string;
  worldId: WorldId;
  duration: string;
  description: string;
}[] = [
  {
    id: 'home-count-fruit',
    title: 'Cùng bé đếm trái cây và chia phần cho cả nhà',
    worldId: 1,
    duration: '10 phút',
    description:
      'Trong bữa ăn hoặc lúc đi chợ về, mời bé đếm số quả cam, quả chuối và đặt đúng số đĩa cho từng thành viên trong gia đình.',
  },
  {
    id: 'home-story-bedtime',
    title: 'Đọc truyện 10 phút trước giờ đi ngủ và hỏi điều bé thích nhất',
    worldId: 6,
    duration: '10–15 phút',
    description:
      'Ba mẹ đọc chậm rãi từng trang tranh, dừng lại hỏi bé “Con đoán bạn nhỏ sẽ làm gì tiếp theo?” để nuôi dưỡng vốn từ và trí tưởng tượng.',
  },
  {
    id: 'home-water-stem',
    title: 'Thí nghiệm nhỏ với chậu nước: Vật chìm – Vật nổi',
    worldId: 4,
    duration: '15 phút',
    description:
      'Chuẩn bị chiếc lá, nắp chai, viên sỏi nhỏ, chiếc thìa gỗ để bé dự đoán trước khi thả vào nước và cùng trò chuyện vì sao.',
  },
  {
    id: 'home-sort-toys',
    title: 'Cùng bé phân loại đồ chơi theo màu sắc hoặc kích thước',
    worldId: 3,
    duration: '10 phút',
    description:
      'Biến giờ dọn đồ chơi thành trò chơi thú vị: nhóm đồ chơi màu đỏ vào giỏ trái, đồ chơi hình vuông vào giỏ phải.',
  },
  {
    id: 'home-art-leaf',
    title: 'Sáng tạo bức tranh từ lá cây khô hoặc nắp chai tái chế',
    worldId: 7,
    duration: '20 phút',
    description:
      'Nhặt vài chiếc lá rụng sạch sẽ, cùng bé xếp thành hình chú cá, chú bướm trên giấy và lắng nghe bé đặt tên cho tác phẩm.',
  },
];

export const FamilyCornerView: React.FC<FamilyCornerViewProps> = ({
  brand,
  authUser,
  linkedChildren,
  selectedChildId,
  onSelectChild,
  allActivities,
  assignments,
  sharedObservations,
  messages,
  familyLogs,
  sharedArtworks,
  onStartActivityForChild,
  onSendFamilyMessage,
  onLogFamilyHomeActivity,
  onLinkAnotherCode,
  onOpenAudioSettings,
  onOpenAbout,
  onExitSpace,
}) => {
  const [tab, setTab] = useState<FamilyTabId>('home');
  const [replyText, setReplyText] = useState('');
  const [activeLogIdea, setActiveLogIdea] = useState<string | null>(null);
  const [customIdeaTitle, setCustomIdeaTitle] = useState('');
  const [reflectionText, setReflectionText] = useState('');
  const [savedLogNotice, setSavedLogNotice] = useState(false);

  const activeChild =
    linkedChildren.find((c) => c.id === selectedChildId) ?? linkedChildren[0];

  const childAssignments = useMemo(
    () =>
      activeChild
        ? assignments
            .filter((a) => a.childId === activeChild.id)
            .sort((a, b) => a.orderIndex - b.orderIndex || b.createdAt.localeCompare(a.createdAt))
        : [],
    [assignments, activeChild]
  );

  const childSharedObs = useMemo(
    () =>
      activeChild
        ? sharedObservations
            .filter((o) => o.childId === activeChild.id && o.sharedWithFamily)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [sharedObservations, activeChild]
  );

  const childMessages = useMemo(
    () =>
      activeChild
        ? messages
            .filter((m) => m.childId === activeChild.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [messages, activeChild]
  );

  const childFamilyLogs = useMemo(
    () =>
      activeChild
        ? familyLogs
            .filter((l) => l.childId === activeChild.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [familyLogs, activeChild]
  );

  const childArtworks = useMemo(
    () =>
      activeChild
        ? sharedArtworks.filter((a) => a.childId === activeChild.id && a.sharedWithFamily !== false)
        : [],
    [sharedArtworks, activeChild]
  );

  const areaCounts = useMemo(() => {
    const keys = Object.keys(DEV_AREA_8_LABELS) as DevelopmentalArea8[];
    const map: Record<DevelopmentalArea8, number> = {} as never;
    keys.forEach((k) => {
      map[k] = 0;
    });
    if (!activeChild) return map;
    activeChild.records.forEach((r) => {
      const a = mapWorldToDevArea8(r.worldId, r.domain);
      map[a] += 1;
    });
    return map;
  }, [activeChild]);

  if (!activeChild) {
    return (
      <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[30px] border-2 border-[#FED7AA] p-8 text-center space-y-4">
          <p className="text-4xl">🏡</p>
          <h2 className="font-display font-bold text-xl text-[#9A3412]">
            Chưa có bé nào được kết nối
          </h2>
          <p className="text-sm font-semibold text-[#64748B]">
            Gia đình hãy nhập mã kết nối riêng do cô giáo gửi để đồng hành cùng hành trình của bé nhé.
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onLinkAnotherCode}
              className="py-3 px-5 rounded-2xl bg-[#EA580C] text-white font-display font-bold text-sm cursor-pointer"
            >
              Nhập mã kết nối từ cô giáo
            </button>
            <button
              type="button"
              onClick={onExitSpace}
              className="py-2.5 px-5 rounded-2xl bg-[#F1F5F9] text-[#334155] font-display font-bold text-sm cursor-pointer"
            >
              Về màn hình chính
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: FamilyTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Trang gia đình', icon: Home },
    { id: 'journey', label: 'Hành trình của bé', icon: BookOpen },
    { id: 'home_play', label: 'Cùng bé học vui', icon: Heart },
    { id: 'messages', label: 'Lời nhắn của cô', icon: MessageCircleHeart },
    { id: 'artworks', label: 'Sản phẩm của bé', icon: Palette },
  ];

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSendFamilyMessage(activeChild.id, replyText.trim());
    setReplyText('');
  };

  const handleSaveHomeLog = (title: string, worldId?: WorldId) => {
    if (!title.trim()) return;
    onLogFamilyHomeActivity({
      childId: activeChild.id,
      activityTitle: title.trim(),
      worldId,
      reflectionNote:
        reflectionText.trim() ||
        'Gia đình đã cùng bé thực hiện hoạt động vui vẻ tại nhà.',
    });
    setActiveLogIdea(null);
    setCustomIdeaTitle('');
    setReflectionText('');
    setSavedLogNotice(true);
    window.setTimeout(() => setSavedLogNotice(false), 4000);
  };

  const maxArea = Math.max(1, ...Object.values(areaCounts));

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FCE8DD]/55 via-[#FFFDF8] to-[#FFF5E1]/75">
      {/* Warm Family Mobile-First Top Bar */}
      <header className="sticky top-0 z-30 bg-white/94 backdrop-blur-md border-b-2 border-[#F7CCB4] shadow-[0_8px_24px_-12px_rgba(220,106,53,0.18)] no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SonCaLogo size="sm" customLogoDataUrl={brand.customLogoDataUrl} />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm sm:text-base text-[#9A421E] truncate">
                Gia đình cùng {activeChild.avatarEmoji} {activeChild.name}
              </p>
              <p className="text-[11px] font-bold text-[#64748B] truncate">
                {AGE_LABELS[activeChild.ageGroup]}
                {activeChild.className ? ` · ${activeChild.className}` : ''}
                {authUser ? ` · Đã đồng bộ` : ''}
              </p>
            </div>
          </div>

          <nav aria-label="Điều hướng gia đình" className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#475569] hover:bg-[#FFF3E0] hover:text-[#9A3412]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAudioSettings && (
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#EAF7F5] text-[#206B60] hover:bg-[#D5F0EC] text-xs font-bold cursor-pointer"
                title="Cài đặt Âm thanh cùng bé – SON CA VOICE"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden md:inline">Âm thanh</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLinkAnotherCode}
              className="p-2.5 rounded-xl bg-[#FFF3E0] text-[#9A3412] hover:bg-[#FED7AA] cursor-pointer"
              title="Nhập thêm mã kết nối cho bé khác trong nhà"
            >
              <KeyRound className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExitSpace}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] font-display font-bold text-xs cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Đổi góc</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet 5-Item Family Nav */}
        <div className="flex lg:hidden items-center justify-around border-t border-[#FFEDD5] px-1.5 py-1.5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex-1 min-h-[42px] flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                  active ? 'bg-[#EA580C] text-white' : 'text-[#64748B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* If this family has multiple linked children (siblings), let them switch ONLY between their own children */}
        {linkedChildren.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 bg-white rounded-2xl border border-[#FED7AA] p-3">
            <span className="text-xs font-bold text-[#9A3412]">Các bé của gia đình:</span>
            {linkedChildren.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectChild(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  c.id === activeChild.id
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-[#FFF7ED] text-[#9A3412]'
                }`}
              >
                {c.avatarEmoji} {c.name}
              </button>
            ))}
          </div>
        )}

        {/* TAB 1: TRANG GIA ĐÌNH */}
        {tab === 'home' && (
          <div className="space-y-6">
            <section className="bg-gradient-to-r from-[#DC6A35] via-[#E8834F] to-[#F5B05B] text-white rounded-[30px] p-6 space-y-2 shadow-[0_18px_36px_-18px_rgba(220,106,53,0.38)]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FFF5E1]">
                Kết nối riêng tư · {brand.schoolName}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl">
                Đồng hành yêu thương cùng {activeChild.avatarEmoji} {activeChild.name}
              </h1>
              <p className="text-sm font-semibold text-[#FFF7ED]">
                Thấu hiểu từng bước tiến bộ nhỏ, trò chuyện dịu dàng cùng {brand.authorTitleName} và chơi vui cùng bé mỗi ngày.
              </p>
            </section>

            {/* Assigned Activities from Teacher */}
            <section className="bg-white rounded-[28px] border-2 border-[#FED7AA] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#9A3412]">
                  Hoạt động cô gửi cho bé ({childAssignments.length})
                </h2>
              </div>

              {childAssignments.length === 0 ? (
                <p className="text-sm font-semibold text-[#64748B]">
                  Tuần này cô chưa gửi hoạt động mới. Ba mẹ có thể chọn một hoạt động trải nghiệm ngoài màn hình ở mục “Cùng bé học vui” nhé!
                </p>
              ) : (
                <div className="space-y-3">
                  {childAssignments.slice(0, 6).map((asg) => {
                    const world = getWorldMeta(asg.worldId);
                    const act = allActivities.find((a) => a.id === asg.activityId);
                    return (
                      <div
                        key={asg.id}
                        className="rounded-2xl border border-[#FFEDD5] bg-[#FFFBF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-bold">
                            <span className="text-[#EA580C]">{world.emoji} {world.shortName}</span>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] ${
                                asg.status === 'da_kham_pha'
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : asg.status === 'dang_kham_pha'
                                  ? 'bg-[#FEF3C7] text-[#B45309]'
                                  : 'bg-[#E0F2FE] text-[#0369A1]'
                              }`}
                            >
                              {asg.status === 'da_kham_pha'
                                ? '✓ Bé đã hoàn thành'
                                : asg.status === 'dang_kham_pha'
                                ? '⏳ Đang khám phá'
                                : 'Chưa khám phá'}
                            </span>
                          </div>
                          <p className="font-display font-bold text-base text-[#1E293B]">
                            {asg.activityTitle}
                          </p>
                          {asg.teacherNote && (
                            <p className="text-xs font-semibold text-[#475569]">
                              Lời cô: “{asg.teacherNote}”
                            </p>
                          )}
                        </div>
                        {act && (
                          <button
                            type="button"
                            onClick={() => onStartActivityForChild(act, asg)}
                            className="px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Play className="w-4 h-4" />
                            Mở cho bé chơi
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Latest Shared Note from Teacher */}
            <section className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-3">
              <h2 className="font-display font-bold text-lg text-[#21635B] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#328A80]" />
                Chia sẻ dịu dàng từ {brand.authorTitleName}
              </h2>
              {childSharedObs.length > 0 ? (
                <div className="rounded-2xl bg-[#F2FBF9] border border-[#BDE5DF] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#328A80]">
                    {childSharedObs[0].date} · {DOMAIN_LABELS[childSharedObs[0].domain]}
                  </p>
                  <p className="text-sm font-semibold text-[#1E293B]">
                    {childSharedObs[0].strengths || childSharedObs[0].note}
                  </p>
                  {childSharedObs[0].nextSuggestion && (
                    <p className="text-xs font-bold text-[#21635B]">
                      Gợi ý đồng hành: {childSharedObs[0].nextSuggestion}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm font-semibold text-[#475569]">
                  {activeChild.teacherNoteForFamily ||
                    'Chúc gia đình và bé có những khoảnh khắc trò chuyện và khám phá thật vui mỗi ngày!'}
                </p>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: HÀNH TRÌNH CỦA BÉ */}
        {tab === 'journey' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#FED7AA] p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-[#9A3412]">
                Sự trưởng thành của {activeChild.name} qua 8 lĩnh vực
              </h2>
              <p className="text-xs font-semibold text-[#64748B]">
                Mỗi bé có nhịp phát triển riêng. Biểu đồ dưới đây giúp ba mẹ thấy những lĩnh vực bé đang hào hứng khám phá nhất.
              </p>
              <div className="space-y-3">
                {(Object.keys(DEV_AREA_8_LABELS) as DevelopmentalArea8[]).map((key) => {
                  const meta = DEV_AREA_8_LABELS[key];
                  const val = areaCounts[key] ?? 0;
                  const pct = Math.round((val / maxArea) * 100);
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs sm:text-sm font-bold text-[#334155]">
                        <span>
                          {meta.emoji} {meta.label}
                        </span>
                        <span className="text-[#EA580C]">{val} lượt khám phá</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#FFF3E0] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.max(val > 0 ? 12 : 0, pct)}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Shared Teacher Observations ONLY */}
            <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-3">
              <h3 className="font-display font-bold text-lg text-[#21635B]">
                Ghi nhận cô chia sẻ cùng gia đình ({childSharedObs.length})
              </h3>
              {childSharedObs.length === 0 ? (
                <p className="text-sm font-semibold text-[#64748B]">
                  Chưa có ghi nhận mới được cô chia sẻ.
                </p>
              ) : (
                childSharedObs.map((obs) => {
                  const lv = ASSESSMENT_LEVEL_META[obs.level ?? 'dang_tien_bo'];
                  return (
                    <div key={obs.id} className="rounded-2xl border border-[#DCEAE7] bg-[#F7FCFB] p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-[#21635B]">
                          {obs.date} · {DOMAIN_LABELS[obs.domain]}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-lg border ${lv.badgeClass}`}>
                          {lv.emoji} {lv.label}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#1E293B]">{obs.strengths || obs.note}</p>
                      {obs.practiceAreas && (
                        <p className="text-xs font-semibold text-[#475569]">
                          Cùng bé luyện thêm: {obs.practiceAreas}
                        </p>
                      )}
                      {obs.nextSuggestion && (
                        <p className="text-xs font-bold text-[#328A80]">
                          Gợi ý tại nhà: {obs.nextSuggestion}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CÙNG BÉ HỌC VUI (OFFSCREEN HOME ACTIVITIES + CONFIRMATION) */}
        {tab === 'home_play' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#FED7AA] p-6 space-y-2">
              <h2 className="font-display font-bold text-2xl text-[#9A3412] flex items-center gap-2">
                <Heart className="w-6 h-6 text-[#EA580C]" />
                Cùng bé học vui tại nhà (Không cần màn hình)
              </h2>
              <p className="text-sm font-semibold text-[#475569]">
                Sau khi cùng bé chơi xong, ba mẹ bấm “Gia đình đã cùng bé thực hiện” và ghi vài dòng cảm nhận để cô giáo theo dõi và tiếp nối trên lớp nhé!
              </p>
            </div>

            {savedLogNotice && (
              <div className="bg-[#DCFCE7] border border-[#86EFAC] rounded-2xl p-4 text-sm font-bold text-[#166534] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Đã gửi chia sẻ hoạt động tại nhà tới {brand.authorTitleName}!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {OFFSCREEN_HOME_IDEAS.map((idea) => {
                const world = getWorldMeta(idea.worldId);
                const isOpen = activeLogIdea === idea.id;
                return (
                  <div
                    key={idea.id}
                    className="bg-white rounded-[26px] border-2 border-[#FED7AA] p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#EA580C]">
                        <span>{world.emoji} {world.shortName}</span>
                        <span>⏱ {idea.duration}</span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#1E293B]">
                        {idea.title}
                      </h3>
                      <p className="text-xs font-semibold text-[#475569] leading-relaxed">
                        {idea.description}
                      </p>
                    </div>

                    {isOpen ? (
                      <div className="space-y-2.5 pt-2 border-t border-[#FFEDD5]">
                        <textarea
                          rows={2}
                          value={reflectionText}
                          onChange={(e) => setReflectionText(e.target.value)}
                          placeholder="Chia sẻ ngắn với cô: Hôm nay bé hào hứng nhất điều gì?"
                          className="w-full px-3 py-2 rounded-xl border border-[#FDBA74] text-xs font-semibold"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveHomeLog(idea.title, idea.worldId)}
                            className="flex-1 py-2.5 rounded-xl bg-[#16A34A] text-white font-display font-bold text-xs cursor-pointer"
                          >
                            Gửi xác nhận cho cô
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveLogIdea(null)}
                            className="px-3 py-2.5 rounded-xl bg-[#F1F5F9] text-[#475569] font-bold text-xs cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLogIdea(idea.id);
                          setReflectionText('');
                        }}
                        className="w-full py-2.5 px-4 rounded-2xl bg-[#FFF3E0] hover:bg-[#FED7AA] text-[#9A3412] font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Gia đình đã cùng bé thực hiện
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Custom Home Activity Share */}
            <div className="bg-white rounded-[26px] border border-[#FED7AA] p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#9A3412]">
                Ghi nhận một hoạt động khác gia đình vừa làm cùng bé
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={customIdeaTitle}
                  onChange={(e) => setCustomIdeaTitle(e.target.value)}
                  placeholder="Tên hoạt động (VD: Cùng bé tưới hoa ngoài ban công)"
                  className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                />
                <input
                  type="text"
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="Cảm nhận của gia đình gửi cô..."
                  className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                />
              </div>
              <button
                type="button"
                disabled={!customIdeaTitle.trim()}
                onClick={() => handleSaveHomeLog(customIdeaTitle, 5)}
                className="px-5 py-2.5 rounded-2xl bg-[#EA580C] disabled:opacity-50 text-white font-display font-bold text-sm cursor-pointer"
              >
                Gửi chia sẻ về cho cô
              </button>
            </div>

            {/* Family Log History */}
            {childFamilyLogs.length > 0 && (
              <div className="bg-white rounded-[26px] border border-[#FED7AA] p-5 space-y-3">
                <h3 className="font-display font-bold text-base text-[#9A3412]">
                  Nhật ký hoạt động tại nhà đã gửi cô ({childFamilyLogs.length})
                </h3>
                {childFamilyLogs.map((log) => (
                  <div key={log.id} className="rounded-2xl bg-[#FFFBF5] border border-[#FFEDD5] p-3.5 space-y-1">
                    <p className="text-xs font-bold text-[#EA580C]">
                      ✓ {log.activityTitle} · {log.createdAt.slice(0, 10)}
                    </p>
                    <p className="text-xs font-semibold text-[#475569]">{log.reflectionNote}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: LỜI NHẮN CỦA CÔ (PRIVATE 1:1 THREAD) */}
        {tab === 'messages' && (
          <div className="space-y-5">
            <div className="bg-white rounded-[28px] border border-[#FED7AA] p-6">
              <h2 className="font-display font-bold text-2xl text-[#9A3412] flex items-center gap-2">
                <MessageCircleHeart className="w-6 h-6 text-[#EA580C]" />
                Trao đổi riêng tư cùng {brand.authorTitleName}
              </h2>
              <p className="text-sm font-semibold text-[#64748B] mt-1">
                Kênh kết nối 1–1 dành riêng cho gia đình {activeChild.name} và cô giáo. Không hiển thị công khai với phụ huynh khác.
              </p>
            </div>

            <form
              onSubmit={handleReplySubmit}
              className="bg-white rounded-[26px] border border-[#FED7AA] p-5 space-y-3"
            >
              <label className="block text-xs font-bold text-[#9A3412]">
                Gửi phản hồi / chia sẻ từ gia đình tới cô giáo
              </label>
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Chia sẻ với cô về niềm vui, sở thích hoặc điều ba mẹ muốn cô hỗ trợ thêm cho bé..."
                className="w-full px-4 py-3 rounded-2xl border border-[#CBD5E1] text-sm font-semibold focus:border-[#EA580C] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Gửi lời chia sẻ cho cô
              </button>
            </form>

            <div className="space-y-3">
              {childMessages.length === 0 ? (
                <div className="bg-white rounded-[26px] border border-[#E2E8F0] p-8 text-center text-sm font-semibold text-[#64748B]">
                  Chưa có lời nhắn nào. Gia đình có thể gửi lời chào đầu tiên tới cô nhé!
                </div>
              ) : (
                childMessages.map((msg) => {
                  const isTeacher = msg.senderRole === 'teacher';
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-[24px] p-4 border space-y-1.5 ${
                        isTeacher
                          ? 'bg-[#F2FBF9] border-[#BDE5DF]'
                          : 'bg-white border-[#FED7AA]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className={isTeacher ? 'text-[#21635B]' : 'text-[#EA580C]'}>
                          {isTeacher ? '🌸 ' : '🏡 '}
                          {msg.senderName}
                        </span>
                        <span className="text-[#64748B]">
                          {FAMILY_MESSAGE_CATEGORY_LABELS[msg.category] ?? ''} ·{' '}
                          {new Date(msg.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#1E293B] whitespace-pre-line">
                        {msg.content}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SẢN PHẨM CỦA BÉ */}
        {tab === 'artworks' && (
          <div className="space-y-5">
            <div className="bg-white rounded-[28px] border border-[#FED7AA] p-6">
              <h2 className="font-display font-bold text-2xl text-[#9A3412] flex items-center gap-2">
                <Palette className="w-6 h-6 text-[#EA580C]" />
                Bộ sưu tập sản phẩm của {activeChild.name}
              </h2>
              <p className="text-sm font-semibold text-[#64748B] mt-1">
                Lưu giữ những bức tranh đáng yêu và tác phẩm sáng tạo của bé để ba mẹ ngắm nhìn và tải về làm kỷ niệm.
              </p>
            </div>

            {childArtworks.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2E8F0] p-10 text-center space-y-2">
                <p className="text-4xl">🎨</p>
                <p className="font-display font-bold text-lg text-[#1E293B]">
                  Chưa có tác phẩm nào được lưu
                </p>
                <p className="text-sm font-semibold text-[#64748B]">
                  Khi bé vẽ tranh hoặc tô màu và bấm lưu, tác phẩm sẽ hiện ngay tại đây.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {childArtworks.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white rounded-[24px] border border-[#FED7AA] overflow-hidden shadow-sm"
                  >
                    <img
                      src={art.dataUrl}
                      alt={art.title}
                      className="w-full h-48 object-contain bg-[#FFFBF5] p-2"
                    />
                    <div className="p-3.5 flex items-center justify-between gap-2 border-t border-[#FFEDD5]">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[#1E293B] truncate">
                          {art.title}
                        </p>
                        <p className="text-xs font-semibold text-[#64748B]">
                          {art.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <a
                        href={art.dataUrl}
                        download={`${art.title}.png`}
                        className="p-2 rounded-xl bg-[#FFF3E0] text-[#9A3412]"
                        title="Tải tranh kỷ niệm"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
      </div>
    </div>
  );
};
