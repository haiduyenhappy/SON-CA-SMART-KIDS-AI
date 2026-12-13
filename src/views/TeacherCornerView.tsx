import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Download,
  Heart,
  Home,
  Layers,
  Map,
  MonitorPlay,
  Palette,
  Plus,
  Printer,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Wand2,
} from 'lucide-react';
import type {
  ActivityItem,
  ActivityPlaylist,
  AgeGroup,
  AppState,
  BrandProfile,
  ChildProfile,
  DevDomain,
  DifficultyLevel,
  TeacherObservation,
  WorldId,
} from '../types/app';
import { INTERACTION_TYPE_LABELS, WORLDS, getWorldMeta } from '../data';
import {
  AGE_LABELS,
  DIFFICULTY_LABELS,
  DOMAIN_LABELS,
  exportObservationsAsCsv,
  exportStateAsJson,
  recommendDifficultyForChild,
} from '../utils/storage';
import { SonCaLogo } from '../components/SonCaLogo';
import { BrandFooter } from '../components/BrandFooter';
import { getMaterialAttribution } from '../config/brand';
import { TeacherAiStudio } from '../components/teacher/TeacherAiStudio';
import { TeacherNoCodeCreator } from '../components/teacher/TeacherNoCodeCreator';
import { TeacherCurriculumMap } from '../components/teacher/TeacherCurriculumMap';
import { DiscoveryCertificateStudio } from '../components/teacher/DiscoveryCertificateStudio';
import { TeacherBrandManager } from '../components/teacher/TeacherBrandManager';

type TeacherTab =
  | 'library'
  | 'curriculum'
  | 'create'
  | 'ai'
  | 'playlists'
  | 'progress'
  | 'certificates'
  | 'brand';

interface TeacherCornerViewProps {
  state: AppState;
  activeChild: ChildProfile;
  allActivities: ActivityItem[];
  onSelectChild: (childId: string) => void;
  onAddChild: (name: string, avatarEmoji: string, ageGroup: AgeGroup) => void;
  onUpdateChildAdaptive: (
    childId: string,
    autoAdapt: boolean,
    preferredLevel: DifficultyLevel
  ) => void;
  onUpdateFamilyNote: (childId: string, note: string) => void;
  onAddObservation: (obs: Omit<TeacherObservation, 'id'>) => void;
  onSaveCustomActivity: (activity: ActivityItem) => void;
  onDeleteCustomActivity: (id: string) => void;
  onToggleFavorite: (activityId: string) => void;
  onSavePlaylist: (playlist: Omit<ActivityPlaylist, 'id' | 'createdAt'>) => void;
  onDeletePlaylist: (id: string) => void;
  onUpdateTeacherSettings: (patch: Partial<AppState['teacherSettings']>) => void;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
  onResetBrand: () => void;
  onClearSampleData: () => void;
  onImportStateJson: (nextState: AppState) => void;
  onLaunchActivity: (activity: ActivityItem, queue?: ActivityItem[], presentation?: boolean) => void;
  onOpenAbout?: () => void;
  onOpenFamily?: () => void;
  onGoHome: () => void;
}

const AVATAR_EMOJIS = ['🐰', '🐿️', '🐱', '🐼', '🐻', '🦊', '🐥', '🦁', '🐸', '🦋', '🐢', '🐝'];

export const TeacherCornerView: React.FC<TeacherCornerViewProps> = ({
  state,
  activeChild,
  allActivities,
  onSelectChild,
  onAddChild,
  onUpdateChildAdaptive,
  onUpdateFamilyNote,
  onAddObservation,
  onSaveCustomActivity,
  onDeleteCustomActivity,
  onToggleFavorite,
  onSavePlaylist,
  onDeletePlaylist,
  onUpdateTeacherSettings,
  onUpdateBrand,
  onResetBrand,
  onClearSampleData,
  onImportStateJson,
  onLaunchActivity,
  onOpenAbout,
  onOpenFamily,
  onGoHome,
}) => {
  const brand = state.brand;
  const [tab, setTab] = useState<TeacherTab>('library');

  // --- Library Filter State ---
  const [searchText, setSearchText] = useState('');
  const [filterWorld, setFilterWorld] = useState<WorldId | 'all'>('all');
  const [filterAge, setFilterAge] = useState<AgeGroup | 'all'>('all');
  const [filterDomain, setFilterDomain] = useState<DevDomain | 'all'>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // --- Playlist Builder State ---
  const [plTitle, setPlTitle] = useState('');
  const [plTheme, setPlTheme] = useState('Chủ đề tuần này');
  const [plAge, setPlAge] = useState<AgeGroup>(activeChild.ageGroup);
  const [plRealStep, setPlRealStep] = useState(
    'Cô tổ chức góc trải nghiệm thực tế cùng đồ vật thật và cho bé chia sẻ cảm nhận với cả lớp.'
  );
  const [plPickedIds, setPlPickedIds] = useState<string[]>([]);
  const [plSearch, setPlSearch] = useState('');

  // --- Child & Observation State ---
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState<AgeGroup>('4-5');
  const [newChildAvatar, setNewChildAvatar] = useState('🐰');
  const [obsDomain, setObsDomain] = useState<DevDomain>('kham_pha_khoa_hoc');
  const [obsContext, setObsContext] = useState<'hoat_dong_thuc_te' | 'tren_man_hinh'>(
    'hoat_dong_thuc_te'
  );
  const [obsNote, setObsNote] = useState('');
  const [obsNext, setObsNext] = useState('');
  const [familyNoteDraft, setFamilyNoteDraft] = useState(activeChild.teacherNoteForFamily);
  const [confirmClearSample, setConfirmClearSample] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  React.useEffect(() => {
    setFamilyNoteDraft(activeChild.teacherNoteForFamily);
  }, [activeChild.id, activeChild.teacherNoteForFamily]);

  const favoriteSet = useMemo(
    () => new Set(state.teacherSettings.favoriteActivityIds),
    [state.teacherSettings.favoriteActivityIds]
  );

  const filteredActivities = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allActivities.filter((a) => {
      if (filterWorld !== 'all' && a.worldId !== filterWorld) return false;
      if (filterAge !== 'all' && !a.ageGroups.includes(filterAge)) return false;
      if (filterDomain !== 'all' && a.domain !== filterDomain) return false;
      if (filterType !== 'all' && a.interactionType !== filterType) return false;
      if (onlyFavorites && !favoriteSet.has(a.id)) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.topic.toLowerCase().includes(q) &&
        !a.educationalGoal.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allActivities, searchText, filterWorld, filterAge, filterDomain, filterType, onlyFavorites, favoriteSet]);

  const handleImportJsonFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.children) && parsed.children.length > 0) {
          onImportStateJson(parsed);
          setStatusMessage('Đã khôi phục dữ liệu lớp học từ tệp sao lưu thành công!');
        } else {
          setStatusMessage(`Tệp sao lưu chưa đúng định dạng của ${brand.appName}.`);
        }
      } catch {
        setStatusMessage('Không đọc được tệp sao lưu này, cô vui lòng kiểm tra lại nhé.');
      }
    };
    reader.readAsText(file);
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plTitle.trim() || plPickedIds.length === 0) return;
    onSavePlaylist({
      title: plTitle.trim(),
      ageGroup: plAge,
      theme: plTheme.trim() || 'Chủ đề khám phá',
      activityIds: plPickedIds,
      realWorldStep: plRealStep.trim(),
    });
    setPlTitle('');
    setPlPickedIds([]);
    setStatusMessage('Đã lưu chuỗi hoạt động mới sẵn sàng cho giờ học cùng bé!');
  };

  const handleAddChildSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName.trim()) return;
    onAddChild(newChildName.trim(), newChildAvatar, newChildAge);
    setNewChildName('');
    setStatusMessage(`Đã thêm hồ sơ học tập của ${newChildName.trim()}!`);
  };

  const handleAddObservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsNote.trim()) return;
    onAddObservation({
      childId: activeChild.id,
      date: new Date().toISOString().slice(0, 10),
      domain: obsDomain,
      context: obsContext,
      note: obsNote.trim(),
      nextSuggestion: obsNext.trim() || 'Tiếp tục khích lệ bé chia sẻ cùng cô và các bạn.',
    });
    setObsNote('');
    setObsNext('');
    setStatusMessage(`Đã lưu ghi nhận quan sát cho ${activeChild.name}!`);
  };

  // Domain counts for active child
  const domainSummary = useMemo(() => {
    const domains = Object.keys(DOMAIN_LABELS) as DevDomain[];
    return domains.map((d) => {
      const count = activeChild.records.filter((r) => r.domain === d).length;
      const independent = activeChild.records.filter(
        (r) => r.domain === d && r.supportLevel === 'tu_thuc_hien'
      ).length;
      return { domain: d, label: DOMAIN_LABELS[d], count, independent };
    });
  }, [activeChild.records]);

  const childObservations = useMemo(
    () => state.observations.filter((o) => o.childId === activeChild.id),
    [state.observations, activeChild.id]
  );

  const recommendedLevel = recommendDifficultyForChild(activeChild);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header: Góc học liệu của cô Nhung */}
      <div className="bg-gradient-to-r from-[#E4F4F2] via-[#FFF5E1] to-[#F6F3FF] border-2 border-[#328A80]/25 rounded-[30px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex items-start sm:items-center gap-4">
          <SonCaLogo size="md" customLogoDataUrl={brand.customLogoDataUrl} />
          <div>
            <p className="text-xs font-bold text-[#328A80]">
              {brand.appName} · {brand.authorTitleName} · {brand.schoolName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#21635B]">
              {brand.teacherCornerName}
            </h1>
            <p className="text-sm font-bold text-[#8F5B0D] mt-0.5">
              “{brand.teacherCornerSubtitle}”
            </p>
            <p className="text-xs font-semibold text-[#64748B] mt-1 tabular-nums">
              Kho hiện có {allActivities.length} hoạt động tương tác · {state.playlists.length} chuỗi hoạt động · {state.children.length} bạn nhỏ
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          {onOpenFamily && (
            <button
              type="button"
              onClick={onOpenFamily}
              className="toy-btn-pink inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#8A2C49] font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-4 h-4" />
              Gia đình cùng bé
            </button>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="toy-btn-soft inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#21635B] font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            Quay về góc của bé
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {(
          [
            { id: 'library', label: 'Kho học liệu của cô', icon: BookOpen },
            { id: 'curriculum', label: 'Bản đồ kiến thức 3–6 tuổi', icon: Map },
            { id: 'create', label: 'Cô sáng tạo trò chơi', icon: Layers },
            { id: 'ai', label: 'Cô sáng tạo cùng AI', icon: Wand2 },
            { id: 'playlists', label: 'Cô chuẩn bị hoạt động', icon: CalendarDays },
            { id: 'progress', label: 'Hành trình & Sự tiến bộ', icon: Sparkles },
            { id: 'certificates', label: 'Phiếu ghi nhận hành trình', icon: Award },
            { id: 'brand', label: 'Thương hiệu & Cô Nhung', icon: Palette },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setStatusMessage('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#328A80] text-white shadow-sm'
                  : 'bg-white border border-[#E5DFD2] text-[#334155] hover:bg-[#EAF7F5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div className="rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] px-4 py-3 text-sm font-bold text-[#15803D] flex items-center justify-between gap-2 no-print">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-xs underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* TAB: BẢN ĐỒ KIẾN THỨC & KỸ NĂNG 3–6 TUỔI */}
      {tab === 'curriculum' && (
        <TeacherCurriculumMap
          allActivities={allActivities}
          initialAgeGroup={activeChild.ageGroup}
          onLaunchActivity={onLaunchActivity}
        />
      )}

      {/* TAB 1: KHO HỌC LIỆU CỦA CÔ */}
      {tab === 'library' && (
        <div className="space-y-5">
          {/* Classroom Preferences Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={state.teacherSettings.showEnglishWorld}
                onChange={(e) =>
                  onUpdateTeacherSettings({ showEnglishWorld: e.target.checked })
                }
                className="w-5 h-5 accent-[#16A34A]"
              />
              <span className="text-sm font-bold text-[#1E293B]">
                Hiển thị Thế giới 9 – Bé vui cùng Tiếng Anh cho lớp học
              </span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#475569]">Nhắc bé nghỉ mắt & vận động sau:</span>
              <select
                value={state.teacherSettings.screenTimeReminderMinutes}
                onChange={(e) =>
                  onUpdateTeacherSettings({ screenTimeReminderMinutes: Number(e.target.value) })
                }
                className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-bold text-xs text-[#1E293B]"
              >
                {[10, 15, 20, 30].map((m) => (
                  <option key={m} value={m}>
                    {m} phút
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Tìm theo tên hoạt động, chủ đề, mục đích giáo dục..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] text-sm font-semibold"
                />
              </div>

              <select
                value={filterWorld}
                onChange={(e) =>
                  setFilterWorld(e.target.value === 'all' ? 'all' : (Number(e.target.value) as WorldId))
                }
                className="px-3 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#1E293B]"
              >
                <option value="all">Tất cả 12 Thế giới</option>
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.emoji} {w.id}. {w.shortName}
                  </option>
                ))}
              </select>

              <select
                value={filterAge}
                onChange={(e) => setFilterAge(e.target.value as AgeGroup | 'all')}
                className="px-3 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#1E293B]"
              >
                <option value="all">Mọi độ tuổi (3–6)</option>
                {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
                  <option key={age} value={age}>
                    {AGE_LABELS[age]}
                  </option>
                ))}
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#1E293B]"
              >
                <option value="all">Mọi hình thức tương tác</option>
                {Object.entries(INTERACTION_TYPE_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterDomain}
                  onChange={(e) => setFilterDomain(e.target.value as DevDomain | 'all')}
                  className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#334155]"
                >
                  <option value="all">Tất cả lĩnh vực phát triển</option>
                  {(Object.keys(DOMAIN_LABELS) as DevDomain[]).map((d) => (
                    <option key={d} value={d}>
                      {DOMAIN_LABELS[d]}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setOnlyFavorites((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    onlyFavorites
                      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
                      : 'bg-white border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-[#D97706]' : ''}`} />
                  Hoạt động cô đánh dấu ({favoriteSet.size})
                </button>
              </div>
              <span className="text-xs font-bold text-[#64748B] tabular-nums">
                Đang hiển thị {filteredActivities.length} / {allActivities.length} hoạt động
              </span>
            </div>
          </div>

          {/* Activities List (capped at 60 initially for crisp speed with "Xem thêm") */}
          <LibraryResultsGrid
            brand={brand}
            activities={filteredActivities}
            favoriteSet={favoriteSet}
            onToggleFavorite={onToggleFavorite}
            onLaunchActivity={onLaunchActivity}
          />
        </div>
      )}

      {/* TAB 2: CÔ SÁNG TẠO TRÒ CHƠI */}
      {tab === 'create' && (
        <TeacherNoCodeCreator
          customActivities={state.customActivities}
          onSaveCustomActivity={onSaveCustomActivity}
          onDeleteCustomActivity={onDeleteCustomActivity}
          onPlayActivity={(act, pres) => onLaunchActivity(act, [act], pres)}
        />
      )}

      {/* TAB 3: CÔ SÁNG TẠO CÙNG AI */}
      {tab === 'ai' && (
        <TeacherAiStudio
          activeChild={activeChild}
          observations={state.observations}
          onSaveCustomActivity={onSaveCustomActivity}
          onUpdateFamilyNote={onUpdateFamilyNote}
          onPreviewActivity={(act) => onLaunchActivity(act, [act], false)}
        />
      )}

      {/* TAB 4: CÔ CHUẨN BỊ HOẠT ĐỘNG (PLAYLISTS & TRÌNH CHIẾU) */}
      {tab === 'playlists' && (
        <div className="space-y-6">
          {/* Existing Playlists */}
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#1E293B]">
              Chuỗi hoạt động cô đã chuẩn bị ({state.playlists.length})
            </h2>
            {state.playlists.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 text-sm font-semibold text-[#64748B]">
                Chưa có chuỗi hoạt động nào. Cô hãy ghép các hoạt động Khởi động → Khám phá → Luyện tập bên dưới nhé!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.playlists.map((pl) => {
                  const items = pl.activityIds
                    .map((id) => allActivities.find((a) => a.id === id))
                    .filter((a): a is ActivityItem => Boolean(a));
                  return (
                    <div
                      key={pl.id}
                      className="bg-white border-2 border-[#BAE6FD] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#0369A1]">
                              {AGE_LABELS[pl.ageGroup]} · {pl.theme}
                            </div>
                            <h3 className="font-display font-bold text-lg text-[#1E293B]">
                              {pl.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeletePlaylist(pl.id)}
                            className="w-8 h-8 rounded-xl bg-[#FFF1F2] text-[#E11D48] flex items-center justify-center shrink-0 cursor-pointer"
                            aria-label="Xóa chuỗi hoạt động"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <ol className="mt-3 space-y-1.5 text-xs font-semibold text-[#334155]">
                          {items.map((it, idx) => (
                            <li key={it.id} className="bg-[#F8FAFC] px-3 py-1.5 rounded-xl">
                              Chặng {idx + 1}: <strong>{it.title}</strong>
                            </li>
                          ))}
                        </ol>
                        <p className="mt-3 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] p-2.5 rounded-xl">
                          🌿 Bước trải nghiệm thực tế: {pl.realWorldStep}
                        </p>
                      </div>

                      {items[0] && (
                        <button
                          type="button"
                          onClick={() => onLaunchActivity(items[0], items, true)}
                          className="w-full py-3 px-4 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <MonitorPlay className="w-4 h-4" />
                          Trình chiếu “Cô và bé cùng khám phá”
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Create New Playlist Form */}
          <form
            onSubmit={handleCreatePlaylist}
            className="bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
          >
            <h3 className="font-display font-bold text-xl text-[#1E293B]">
              Tạo chuỗi hoạt động mới cho ngày / tuần học
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Tên chuỗi hoạt động *
                </label>
                <input
                  type="text"
                  required
                  value={plTitle}
                  onChange={(e) => setPlTitle(e.target.value)}
                  placeholder="Ví dụ: Giờ học thứ Tư – Khám phá phương tiện giao thông"
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-bold text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Độ tuổi lớp</label>
                <select
                  value={plAge}
                  onChange={(e) => setPlAge(e.target.value as AgeGroup)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-bold text-sm"
                >
                  {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
                    <option key={age} value={age}>
                      {AGE_LABELS[age]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Chủ đề nhánh</label>
                <input
                  type="text"
                  value={plTheme}
                  onChange={(e) => setPlTheme(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Hoạt động trải nghiệm thực tế sau khi kết thúc màn hình
                </label>
                <input
                  type="text"
                  value={plRealStep}
                  onChange={(e) => setPlRealStep(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
                />
              </div>
            </div>

            {/* Pick Activities */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#475569]">
                  Chọn các hoạt động đưa vào chuỗi ({plPickedIds.length} hoạt động đã chọn):
                </label>
                <input
                  type="text"
                  value={plSearch}
                  onChange={(e) => setPlSearch(e.target.value)}
                  placeholder="Tìm nhanh hoạt động để thêm..."
                  className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold w-64"
                />
              </div>
              <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
                {allActivities
                  .filter((a) => {
                    const q = plSearch.trim().toLowerCase();
                    if (!q) return a.ageGroups.includes(plAge);
                    return a.title.toLowerCase().includes(q) || a.topic.toLowerCase().includes(q);
                  })
                  .slice(0, 40)
                  .map((a) => {
                    const checked = plPickedIds.includes(a.id);
                    const w = getWorldMeta(a.worldId);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setPlPickedIds((prev) =>
                            checked ? prev.filter((id) => id !== a.id) : [...prev, a.id]
                          )
                        }
                        className={`text-left px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                          checked
                            ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                            : 'bg-white border-[#E2E8F0] text-[#334155] hover:bg-[#F0F9FF]'
                        }`}
                      >
                        <span className="truncate">
                          {w.emoji} {a.title}
                        </span>
                        <span>{checked ? '✓' : '+'}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!plTitle.trim() || plPickedIds.length === 0}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-display font-bold text-base cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                Lưu chuỗi hoạt động
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: HÀNH TRÌNH & SỰ TIẾN BỘ CỦA BÉ */}
      {tab === 'progress' && (
        <div className="space-y-6">
          {/* Child Switcher + Add Child */}
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-5 space-y-4 no-print">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-bold text-xl text-[#1E293B]">
                Chọn bạn nhỏ để xem hành trình & sự tiến bộ
              </h2>
              <div className="flex flex-wrap gap-2">
                {state.children.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onSelectChild(ch.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-sm font-bold cursor-pointer ${
                      ch.id === activeChild.id
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E0F2FE]'
                    }`}
                  >
                    <span>{ch.avatarEmoji}</span>
                    <span>{ch.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add New Child (Nickname + Animal Icon only — child privacy) */}
            <form
              onSubmit={handleAddChildSubmit}
              className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-end gap-3"
            >
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Thêm tên gọi thân mật của bé (không cần nhập họ tên đầy đủ hay thông tin nhạy cảm)
                </label>
                <input
                  type="text"
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  placeholder="Ví dụ: Bé Bông, Bé Cà Rốt..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Biểu tượng</label>
                <select
                  value={newChildAvatar}
                  onChange={(e) => setNewChildAvatar(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-lg"
                >
                  {AVATAR_EMOJIS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Độ tuổi</label>
                <select
                  value={newChildAge}
                  onChange={(e) => setNewChildAge(e.target.value as AgeGroup)}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-bold"
                >
                  {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
                    <option key={age} value={age}>
                      {AGE_LABELS[age]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Thêm bé
              </button>
            </form>
          </div>

          {/* Printable Individual Child Progress Summary */}
          <div className="print-clean bg-white border-2 border-[#328A80]/30 rounded-3xl p-6 space-y-5 shadow-sm">
            {/* Printable Brand Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE7D8] text-xs font-bold text-[#256F67]">
              <span className="inline-flex items-center gap-2">
                <SonCaLogo size="xs" customLogoDataUrl={brand.customLogoDataUrl} />
                <span>
                  {brand.appName} – {brand.appVietnameseTitle}
                </span>
              </span>
              <span className="text-[#475569]">
                {brand.authorTitleName} · {brand.schoolName}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeChild.avatarEmoji}</span>
                <div>
                  <h3 className="font-display font-bold text-2xl text-[#1E293B]">
                    Hành trình phát triển của {activeChild.name}
                  </h3>
                  <p className="text-sm font-semibold text-[#64748B]">
                    {AGE_LABELS[activeChild.ageGroup]} · {activeChild.records.length} hoạt động đã trải nghiệm · {activeChild.garden.length} mầm xanh trong Khu vườn trưởng thành
                  </p>
                </div>
              </div>

              {/* Adaptive Difficulty Control */}
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3 space-y-1.5 no-print">
                <label className="flex items-center gap-2 text-xs font-bold text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeChild.autoAdaptLevel}
                    onChange={(e) =>
                      onUpdateChildAdaptive(
                        activeChild.id,
                        e.target.checked,
                        activeChild.preferredLevel
                      )
                    }
                    className="accent-[#0284C7]"
                  />
                  Tự động điều chỉnh mức độ nhẹ nhàng (hiện đề xuất: {DIFFICULTY_LABELS[recommendedLevel]})
                </label>
                {!activeChild.autoAdaptLevel && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#64748B]">Cô chọn mức cho bé:</span>
                    <select
                      value={activeChild.preferredLevel}
                      onChange={(e) =>
                        onUpdateChildAdaptive(
                          activeChild.id,
                          false,
                          e.target.value as DifficultyLevel
                        )
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold"
                    >
                      {(['lam_quen', 'kham_pha', 'thu_suc'] as DifficultyLevel[]).map((d) => (
                        <option key={d} value={d}>
                          {DIFFICULTY_LABELS[d]}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Domain Progress Bars (non-competitive visual journey) */}
            <div className="space-y-3">
              <h4 className="font-display font-bold text-lg text-[#1E293B]">
                Sự tiến bộ theo từng lĩnh vực phát triển
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {domainSummary.map((item) => {
                  const pct = Math.min(100, item.count * 20);
                  return (
                    <div key={item.domain} className="bg-[#FFFDF7] border border-[#E2E8F0] rounded-2xl p-3.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#334155] mb-1.5">
                        <span>{item.label}</span>
                        <span className="text-[#0369A1] tabular-nums">
                          {item.count} hoạt động ({item.independent} bé tự tin hoàn thành)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#22C55E] transition-all"
                          style={{ width: `${Math.max(item.count > 0 ? 12 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Real-World Teacher Observations List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
              <div className="space-y-3">
                <h4 className="font-display font-bold text-lg text-[#1E293B]">
                  Nhật ký quan sát của cô ({childObservations.length})
                </h4>
                {childObservations.length === 0 ? (
                  <p className="text-sm font-semibold text-[#64748B]">
                    Chưa có ghi nhận quan sát nào cho {activeChild.name}. Cô ghi thêm ở khung bên cạnh để tổng hợp đầy đủ cả trên màn hình và hoạt động thực tế nhé!
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {[...childObservations].reverse().map((obs) => (
                      <div key={obs.id} className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] text-sm">
                        <div className="text-xs font-bold text-[#15803D]">
                          {obs.date} · {DOMAIN_LABELS[obs.domain]} ·{' '}
                          {obs.context === 'hoat_dong_thuc_te'
                            ? 'Quan sát hoạt động thực tế'
                            : 'Quan sát hoạt động học số'}
                        </div>
                        <p className="font-semibold text-[#1E293B] mt-1">{obs.note}</p>
                        <p className="text-xs font-semibold text-[#0369A1] mt-1">
                          Gợi ý hoạt động tiếp theo: {obs.nextSuggestion}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Log New Real-World Observation */}
              <form
                onSubmit={handleAddObservationSubmit}
                className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3 no-print"
              >
                <h4 className="font-display font-bold text-base text-[#1E293B]">
                  Ghi thêm quan sát của cô về {activeChild.name}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={obsDomain}
                    onChange={(e) => setObsDomain(e.target.value as DevDomain)}
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold"
                  >
                    {(Object.keys(DOMAIN_LABELS) as DevDomain[]).map((d) => (
                      <option key={d} value={d}>
                        {DOMAIN_LABELS[d]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={obsContext}
                    onChange={(e) =>
                      setObsContext(e.target.value as 'hoat_dong_thuc_te' | 'tren_man_hinh')
                    }
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold"
                  >
                    <option value="hoat_dong_thuc_te">Quan sát hoạt động thực tế</option>
                    <option value="tren_man_hinh">Quan sát hoạt động học số</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={obsNote}
                  onChange={(e) => setObsNote(e.target.value)}
                  placeholder="Điều bé đã làm được hoặc cảm xúc hào hứng của bé hôm nay..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
                <input
                  type="text"
                  value={obsNext}
                  onChange={(e) => setObsNext(e.target.value)}
                  placeholder="Gợi ý hoạt động tiếp theo cùng cô hoặc gia đình..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm cursor-pointer"
                >
                  Lưu ghi nhận quan sát
                </button>
              </form>
            </div>

            {/* Family Loving Note Editor */}
            <div className="bg-[#FFF1F2] border border-[#FECDD3] rounded-2xl p-4 space-y-2.5 no-print">
              <div className="flex items-center gap-2 text-sm font-bold text-[#BE123C]">
                <Heart className="w-4 h-4 fill-[#FB7185] text-[#FB7185]" />
                <span>Lời nhắn yêu thương của cô gửi gia đình {activeChild.name}</span>
              </div>
              <textarea
                rows={2}
                value={familyNoteDraft}
                onChange={(e) => setFamilyNoteDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#FECDD3] bg-white text-sm font-semibold"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateFamilyNote(activeChild.id, familyNoteDraft);
                    setStatusMessage(`Đã cập nhật lời nhắn gửi gia đình của ${activeChild.name}!`);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold text-xs cursor-pointer"
                >
                  Lưu lời nhắn cho gia đình
                </button>
              </div>
            </div>
          </div>

          {/* Export, Print, Backup & Privacy Tools */}
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-5 space-y-4 no-print">
            <h3 className="font-display font-bold text-lg text-[#1E293B]">
              Xuất bảng tổng hợp, Sao lưu & Bảo vệ dữ liệu trên thiết bị
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
              Toàn bộ hành trình của bé, tranh vẽ và học liệu của cô được lưu trực tiếp trên thiết bị đang sử dụng để bảo vệ quyền riêng tư của trẻ. Cô nên sao lưu tệp định kỳ khi muốn chuyển sang máy khác.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => exportObservationsAsCsv(state)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold text-xs sm:text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Xuất bảng quan sát (CSV tiếng Việt)
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#15803D] font-bold text-xs sm:text-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                In trang tổng hợp cho bé
              </button>

              <button
                type="button"
                onClick={() => exportStateAsJson(state)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-bold text-xs sm:text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Sao lưu dữ liệu (JSON)
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] font-bold text-xs sm:text-sm cursor-pointer">
                <Upload className="w-4 h-4" />
                Khôi phục từ tệp JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => handleImportJsonFile(e.target.files?.[0])}
                />
              </label>

              {state.hasSampleData && !confirmClearSample && (
                <button
                  type="button"
                  onClick={() => setConfirmClearSample(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Xóa dữ liệu mẫu để bắt đầu lớp học mới
                </button>
              )}
            </div>

            {confirmClearSample && (
              <div className="p-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-[#881337]">
                  Cô chắc chắn muốn xóa 3 bạn nhỏ mẫu để bắt đầu một lớp học mới tinh chứ? (Kho 360+ hoạt động vẫn giữ nguyên!)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClearSample(false)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold text-[#334155] cursor-pointer"
                  >
                    Giữ lại dữ liệu mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearSampleData();
                      setConfirmClearSample(false);
                      setStatusMessage('Đã tạo không gian lớp học mới sạch sẽ cho cô và các bé!');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-bold cursor-pointer"
                  >
                    Xác nhận làm mới lớp học
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: PHIẾU GHI NHẬN HÀNH TRÌNH KHÁM PHÁ (6 MẪU) */}
      {tab === 'certificates' && (
        <DiscoveryCertificateStudio
          brand={brand}
          childrenList={state.children}
          activeChild={activeChild}
          onSelectChild={onSelectChild}
        />
      )}

      {/* TAB 7: CẤU HÌNH THƯƠNG HIỆU & CÔ NHUNG ĐỒNG HÀNH */}
      {tab === 'brand' && (
        <TeacherBrandManager
          brand={brand}
          inclusive={state.inclusive}
          onUpdateBrand={onUpdateBrand}
          onResetBrand={onResetBrand}
        />
      )}

      <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
    </div>
  );
};

// Paginated cleanly to keep DOM light and crisp across 360+ activities
const LibraryResultsGrid: React.FC<{
  brand: BrandProfile;
  activities: ActivityItem[];
  favoriteSet: Set<string>;
  onToggleFavorite: (id: string) => void;
  onLaunchActivity: (activity: ActivityItem, queue?: ActivityItem[], presentation?: boolean) => void;
}> = ({ brand, activities, favoriteSet, onToggleFavorite, onLaunchActivity }) => {
  const [visibleCount, setVisibleCount] = useState(36);

  React.useEffect(() => {
    setVisibleCount(36);
  }, [activities.length]);

  if (activities.length === 0) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 text-center text-sm font-bold text-[#64748B]">
        Không tìm thấy hoạt động nào khớp với bộ lọc hiện tại. Cô thử mở rộng độ tuổi hoặc từ khóa tìm kiếm nhé!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.slice(0, visibleCount).map((act) => {
          const w = getWorldMeta(act.worldId);
          const isFav = favoriteSet.has(act.id);
          return (
            <div
              key={act.id}
              className="bg-white border border-[#E5DFD2] hover:border-[#328A80] rounded-3xl p-4 flex flex-col justify-between gap-3 transition-colors shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-[#475569]">
                    {w.emoji} {w.shortName} · {act.ageGroups.map((a) => `${a}t`).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(act.id)}
                    aria-label="Đánh dấu yêu thích"
                    className="text-[#D97706] cursor-pointer shrink-0"
                  >
                    <Star className={`w-4 h-4 ${isFav ? 'fill-[#F59E0B]' : 'text-[#CBD5E1]'}`} />
                  </button>
                </div>
                <h3 className="font-display font-bold text-base text-[#1E293B] leading-snug">
                  {act.title}
                </h3>
                <p className="text-xs font-semibold text-[#64748B] mt-1 line-clamp-2">
                  {act.educationalGoal}
                </p>
                <div className="text-[11px] font-bold text-[#256F67] mt-2">
                  {INTERACTION_TYPE_LABELS[act.interactionType]} · {DIFFICULTY_LABELS[act.difficulty]}
                </div>
                <p className="text-[10px] font-semibold text-[#64748B] mt-1.5">
                  {getMaterialAttribution(act, brand)}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#EFE7D8]">
                <button
                  type="button"
                  onClick={() => onLaunchActivity(act, activities, false)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#EAF7F5] hover:bg-[#D5EFEA] text-[#21635B] font-bold text-xs cursor-pointer"
                >
                  Xem thử
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchActivity(act, activities, true)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#328A80] hover:bg-[#256F67] text-white font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <MonitorPlay className="w-3.5 h-3.5" />
                  Cô và bé cùng khám phá
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {visibleCount < activities.length && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 36)}
            className="px-6 py-3 rounded-2xl bg-white border-2 border-[#BAE6FD] hover:bg-[#F0F9FF] text-[#0369A1] font-bold text-sm cursor-pointer"
          >
            Xem thêm hoạt động ({activities.length - visibleCount} hoạt động nữa)
          </button>
        </div>
      )}
    </div>
  );
};
