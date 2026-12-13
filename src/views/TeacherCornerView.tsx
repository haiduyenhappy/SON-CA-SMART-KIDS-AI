import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarPlus,
  Check,
  Cloud,
  Copy,
  FileCheck2,
  FolderOpen,
  HeartHandshake,
  Home,
  KeyRound,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MessageCircleHeart,
  NotebookPen,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  Presentation,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Users,
  Volume2,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ActivityItem,
  AgeGroup,
  AppState,
  BrandProfile,
  ChildProfile,
  DevDomain,
  DifficultyLevel,
  FamilyMessageCategory,
  InclusiveSettings,
  PairingCodeRecord,
  TeacherObservation,
  WorldId,
} from '../types/app';
import { getWorldMeta, WORLDS } from '../data/worlds';
import {
  AGE_LABELS,
  DIFFICULTY_LABELS,
  DOMAIN_LABELS,
  exportStateAsJson,
} from '../utils/storage';
import { SonCaLogo } from '../components/SonCaLogo';
import { BrandFooter } from '../components/BrandFooter';
import { TeacherNoCodeCreator } from '../components/teacher/TeacherNoCodeCreator';
import { TeacherAiStudio } from '../components/teacher/TeacherAiStudio';
import { TeacherCurriculumMap } from '../components/teacher/TeacherCurriculumMap';
import { DiscoveryCertificateStudio } from '../components/teacher/DiscoveryCertificateStudio';
import { TeacherBrandManager } from '../components/teacher/TeacherBrandManager';
import { TeacherVoiceCheckPanel } from '../components/teacher/TeacherVoiceCheckPanel';
import { TeacherAssignmentComposer } from '../components/teacher/TeacherAssignmentComposer';
import {
  ChildJourneyDetailPanel,
  ChildrenProgressChartsPanel,
  EducationDossierPanel,
  FamilyConnectionPanel,
  TeacherObservationPanel,
} from '../components/teacher/TeacherJourneyAnalytics';

export type TeacherSectionId =
  | 'overview'
  | 'children'
  | 'library'
  | 'creator'
  | 'ai_creator'
  | 'assign'
  | 'journey'
  | 'progress'
  | 'observe'
  | 'family_connect'
  | 'classroom'
  | 'dossier';

interface TeacherCornerViewProps {
  state: AppState;
  activeChild: ChildProfile;
  allActivities: ActivityItem[];
  authUser: User | null;
  pendingSyncCount: number;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSelectChild: (id: string) => void;
  onAddChild: (payload: {
    name: string;
    avatarEmoji: string;
    ageGroup: AgeGroup;
    className: string;
    groupName: string;
  }) => void;
  onUpdateChild: (id: string, patch: Partial<ChildProfile>) => void;
  onDeleteChild: (id: string) => void;
  onGeneratePairingCode: (child: ChildProfile) => PairingCodeRecord;
  onRevokePairingCode: (code: string) => void;
  onSendAssignments: (payload: {
    activities: ActivityItem[];
    targetScope: 'class' | 'group' | 'child';
    targetChildIds: string[];
    groupName?: string;
    topic: string;
    teacherNote: string;
    startDate: string;
    recommendedWindow: string;
  }) => void;
  onDeleteAssignment: (id: string) => void;
  onUpdateFamilyNote: (childId: string, note: string) => void;
  onAddObservation: (obs: Omit<TeacherObservation, 'id'>) => void;
  onSendMessage: (payload: {
    targetChildIds: string[];
    category: FamilyMessageCategory;
    content: string;
  }) => void;
  onSaveCustomActivity: (activity: ActivityItem) => void;
  onDeleteCustomActivity: (id: string) => void;
  onToggleFavorite: (activityId: string) => void;
  onUpdateTeacherSettings: (patch: Partial<AppState['teacherSettings']>) => void;
  onUpdateInclusive: (patch: Partial<InclusiveSettings>) => void;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
  onResetBrand: () => void;
  onClearSampleData: () => void;
  onImportStateJson: (state: AppState) => void;
  onLaunchActivity: (activity: ActivityItem, queue?: ActivityItem[], presentation?: boolean) => void;
  onOpenAudioSettings?: () => void;
  onOpenAbout: () => void;
  onExitSpace: () => void;
}

const AVATAR_OPTIONS = ['🐿️', '🐱', '🐼', '🐰', '🦊', '🦁', '🐻', '🐤', '🐸', '🦋', '🐬', '🦄'];

export const TeacherCornerView: React.FC<TeacherCornerViewProps> = ({
  state,
  activeChild,
  allActivities,
  authUser,
  pendingSyncCount,
  onSignInGoogle,
  onSignOut,
  onSelectChild,
  onAddChild,
  onUpdateChild,
  onDeleteChild,
  onGeneratePairingCode,
  onRevokePairingCode,
  onSendAssignments,
  onDeleteAssignment,
  onUpdateFamilyNote,
  onAddObservation,
  onSendMessage,
  onSaveCustomActivity,
  onDeleteCustomActivity,
  onToggleFavorite,
  onUpdateTeacherSettings,
  onUpdateInclusive,
  onUpdateBrand,
  onResetBrand,
  onClearSampleData,
  onImportStateJson,
  onLaunchActivity,
  onOpenAudioSettings,
  onOpenAbout,
  onExitSpace,
}) => {
  const [section, setSection] = useState<TeacherSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Module 2: Children CRUD & Pairing Code state
  const [childSearch, setChildSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('🐰');
  const [newAge, setNewAge] = useState<AgeGroup>('4-5');
  const [newClass, setNewClass] = useState('Lớp Chồi Sơn Ca');
  const [newGroup, setNewGroup] = useState('Nhóm Hoa Nắng');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteChildId, setConfirmDeleteChildId] = useState<string | null>(null);

  // Module 3: Material Library filters
  const [libSearch, setLibSearch] = useState('');
  const [libWorld, setLibWorld] = useState<WorldId | 'all'>('all');
  const [libAge, setLibAge] = useState<AgeGroup | 'all'>('all');
  const [libDomain, setLibDomain] = useState<DevDomain | 'all'>('all');
  const [libDiff, setLibDiff] = useState<DifficultyLevel | 'all'>('all');
  const [libOnlyFav, setLibOnlyFav] = useState(false);

  // Module 11: Classroom presentation search
  const [presSearch, setPresSearch] = useState('');
  const [presWorld, setPresWorld] = useState<WorldId | 'all'>('all');

  // Module 12: Dossier sub-tab
  const [dossierTab, setDossierTab] = useState<'evidence' | 'certificates' | 'curriculum' | 'brand' | 'voice'>('evidence');

  const activeChildren = useMemo(
    () => state.children.filter((c) => !c.archived),
    [state.children]
  );

  // Real metrics for Module 1 (Trang của cô)
  const overviewStats = useMemo(() => {
    const participatedIds = new Set(
      activeChildren.filter((c) => c.records.length > 0).map((c) => c.id)
    );
    const inProgressAssignments = state.assignments.filter(
      (a) => a.status === 'dang_kham_pha'
    ).length;
    const needSupportChildren = activeChildren.filter((c) => {
      const recent = c.records.slice(-3);
      const lowRecent = recent.some((r) => r.supportLevel === 'cung_co_kham_pha');
      const obsNeed = state.observations.some(
        (o) => o.childId === c.id && o.level === 'can_ho_tro'
      );
      return lowRecent || obsNeed;
    });
    const familyMessages = state.messages.filter((m) => m.senderRole === 'family');
    return {
      totalChildren: activeChildren.length,
      preparedAssignments: state.assignments.length,
      participatedCount: participatedIds.size,
      inProgressAssignments,
      needSupportChildren,
      familyShareCount: familyMessages.length + state.familyLogs.length,
    };
  }, [activeChildren, state.assignments, state.observations, state.messages, state.familyLogs]);

  const filteredChildren = useMemo(() => {
    const q = childSearch.trim().toLowerCase();
    return activeChildren.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.className ?? '').toLowerCase().includes(q) ||
        (c.groupName ?? '').toLowerCase().includes(q)
    );
  }, [activeChildren, childSearch]);

  const filteredLibrary = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    const favSet = new Set(state.teacherSettings.favoriteActivityIds);
    return allActivities.filter((a) => {
      if (libWorld !== 'all' && a.worldId !== libWorld) return false;
      if (libAge !== 'all' && !a.ageGroups.includes(libAge)) return false;
      if (libDomain !== 'all' && a.domain !== libDomain) return false;
      if (libDiff !== 'all' && a.difficulty !== libDiff) return false;
      if (libOnlyFav && !favSet.has(a.id)) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.topic.toLowerCase().includes(q) ||
        a.educationalGoal.toLowerCase().includes(q)
      );
    });
  }, [allActivities, libSearch, libWorld, libAge, libDomain, libDiff, libOnlyFav, state.teacherSettings.favoriteActivityIds]);

  const presentationActivities = useMemo(() => {
    const q = presSearch.trim().toLowerCase();
    return allActivities
      .filter((a) => {
        if (presWorld !== 'all' && a.worldId !== presWorld) return false;
        if (!q) return true;
        return a.title.toLowerCase().includes(q) || a.topic.toLowerCase().includes(q);
      })
      .slice(0, 36);
  }, [allActivities, presSearch, presWorld]);

  const navItems: {
    id: TeacherSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Trang của cô', icon: Home },
    { id: 'children', label: 'Các bé của cô', icon: Users },
    { id: 'library', label: 'Kho học liệu của cô', icon: FolderOpen },
    { id: 'creator', label: 'Cô sáng tạo trò chơi', icon: Palette },
    { id: 'ai_creator', label: 'Cô sáng tạo cùng AI', icon: Wand2 },
    { id: 'assign', label: 'Cô chuẩn bị hoạt động', icon: CalendarPlus },
    { id: 'journey', label: 'Hành trình của từng bé', icon: BookOpen },
    { id: 'progress', label: 'Sự tiến bộ của các bé', icon: BarChart3 },
    { id: 'observe', label: 'Cô ghi nhận', icon: NotebookPen },
    { id: 'family_connect', label: 'Kết nối gia đình', icon: MessageCircleHeart },
    { id: 'classroom', label: 'Cô và bé cùng khám phá', icon: Presentation },
    { id: 'dossier', label: 'Hành trình giáo dục', icon: Award },
  ];

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleDuplicateActivity = (act: ActivityItem) => {
    const copy: ActivityItem = {
      ...act,
      id: `custom-copy-${Date.now()}`,
      title: `${act.title} (Bản cô chỉnh sửa)`,
      isCustom: true,
      authorName: state.brand.authorTitleName,
    };
    onSaveCustomActivity(copy);
  };

  const handleCreateChildSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddChild({
      name: newName.trim(),
      avatarEmoji: newAvatar,
      ageGroup: newAge,
      className: newClass.trim() || 'Lớp Sơn Ca',
      groupName: newGroup.trim() || 'Nhóm Hoa Nắng',
    });
    setNewName('');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.children)) {
          onImportStateJson(parsed);
        }
      } catch {
        // Ignore malformed file
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4FBF9] via-[#FFFDF8] to-[#FFF5E1]/45 flex flex-col lg:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white/95 backdrop-blur-md border-r border-[#DCEAE7] shrink-0 transition-all duration-200 no-print ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        <div className="p-4 border-b border-[#E6F1EE] flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <SonCaLogo size="sm" customLogoDataUrl={state.brand.customLogoDataUrl} />
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-[#206B60] truncate">
                  {state.brand.teacherCornerName}
                </p>
                <p className="text-[11px] font-bold text-[#64748B] truncate">
                  {state.brand.authorTitleName}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="p-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] cursor-pointer mx-auto"
            title={sidebarCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                title={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-display font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#328A80] to-[#206B60] text-white shadow-sm'
                    : 'text-[#334155] hover:bg-[#EAF7F5] hover:text-[#206B60]'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E6F1EE] space-y-2">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-bold text-[#475569]">
              {authUser ? (
                <div className="flex items-center gap-1.5 text-[#15803D]">
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Đồng bộ trực tuyến{pendingSyncCount > 0 ? ` (${pendingSyncCount} chờ)` : ''}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#B45309]">
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Đang lưu cục bộ trên máy này</span>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onExitSpace}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] font-display font-bold text-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Về màn hình chính</span>}
          </button>
        </div>
      </aside>

      {/* Main Right Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white/94 backdrop-blur-md border-b border-[#DCEAE7] px-4 sm:px-6 h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 rounded-xl bg-[#EAF7F5] text-[#21635B] cursor-pointer"
              aria-label="Mở danh mục của cô"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-display font-bold text-base sm:text-lg text-[#21635B] truncate">
                {navItems.find((n) => n.id === section)?.label}
              </p>
              <p className="text-[11px] font-bold text-[#64748B] truncate">
                {state.brand.appName} · {state.brand.schoolName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSection('dossier');
                setDossierTab('voice');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                section === 'dossier' && dossierTab === 'voice'
                  ? 'bg-[#328A80] text-white'
                  : 'bg-[#FFF3E3] hover:bg-[#FFE6C7] text-[#9A5B14]'
              }`}
              title="Mở góc kiểm tra lời cô – SON CA VOICE 2.0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kiểm tra lời cô</span>
            </button>
            {onOpenAudioSettings && (
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAF7F5] hover:bg-[#D5F0EC] text-xs font-bold text-[#206B60] cursor-pointer"
                title="Cài đặt Âm thanh cùng bé – SON CA VOICE"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Âm thanh cùng bé</span>
              </button>
            )}
            {authUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs font-bold text-[#21635B] bg-[#EAF7F5] px-3 py-1.5 rounded-xl">
                  {authUser.displayName || authUser.email}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-3 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-bold text-[#334155] cursor-pointer"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignInGoogle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#328A80] hover:bg-[#246E66] text-white text-xs font-bold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Đăng nhập Google đồng bộ
              </button>
            )}
          </div>
        </header>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/45 lg:hidden flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] bg-white h-full p-4 flex flex-col justify-between overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-base text-[#21635B]">
                    {state.brand.teacherCornerName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-xl bg-[#F1F5F9]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSection(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-display font-bold ${
                          active ? 'bg-[#328A80] text-white' : 'text-[#334155]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={onExitSpace}
                className="mt-4 w-full py-2.5 rounded-2xl bg-[#F1F5F9] font-display font-bold text-xs text-[#334155]"
              >
                Về màn hình chính
              </button>
            </div>
          </div>
        )}

        {/* Section Content Area */}
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* MODULE 1: TRANG CỦA CÔ */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-[#21635B] to-[#328A80] text-white rounded-[30px] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#CCFBF1]">
                    {state.brand.schoolName} · {state.brand.locality}
                  </p>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl">
                    Chào {state.brand.authorTitleName}!
                  </h1>
                  <p className="text-sm font-semibold text-[#E6FFFA]">
                    Hôm nay cô có thể chuẩn bị hoạt động gửi bé, ghi nhận hành trình trưởng thành và kết nối ấm áp cùng gia đình.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSection('assign')}
                    className="px-4 py-2.5 rounded-2xl bg-[#F5C76B] hover:bg-[#eab308] text-[#1E293B] font-display font-bold text-sm cursor-pointer"
                  >
                    + Chuẩn bị & gửi hoạt động
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('classroom')}
                    className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Trình chiếu cả lớp
                  </button>
                </div>
              </div>

              {/* 6 Real-Data Overview Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    label: 'Các bé của cô',
                    value: overviewStats.totalChildren,
                    sub: 'Hồ sơ đang đồng hành',
                    action: () => setSection('children'),
                    color: 'text-[#21635B]',
                  },
                  {
                    label: 'Hoạt động cô đã chuẩn bị',
                    value: overviewStats.preparedAssignments,
                    sub: 'Đã gửi tới mục Cô gửi bé',
                    action: () => setSection('assign'),
                    color: 'text-[#0284C7]',
                  },
                  {
                    label: 'Những bé đã tham gia',
                    value: overviewStats.participatedCount,
                    sub: 'Có hoạt động đã hoàn thành',
                    action: () => setSection('journey'),
                    color: 'text-[#16A34A]',
                  },
                  {
                    label: 'Hoạt động đang khám phá',
                    value: overviewStats.inProgressAssignments,
                    sub: 'Đang mở dở dang',
                    action: () => setSection('assign'),
                    color: 'text-[#D97706]',
                  },
                  {
                    label: 'Các bé cần cô hỗ trợ thêm',
                    value: overviewStats.needSupportChildren.length,
                    sub: 'Gợi ý đồng hành dịu dàng',
                    action: () => setSection('observe'),
                    color: 'text-[#9333EA]',
                  },
                  {
                    label: 'Chia sẻ mới từ gia đình',
                    value: overviewStats.familyShareCount,
                    sub: 'Lời nhắn & hoạt động tại nhà',
                    action: () => setSection('family_connect'),
                    color: 'text-[#EA580C]',
                  },
                ].map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={c.action}
                    className="text-left bg-white rounded-[24px] border border-[#DCEAE7] hover:border-[#328A80] p-5 shadow-sm transition-all cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#64748B]">{c.label}</p>
                    <p className={`font-display font-bold text-3xl mt-1 ${c.color}`}>{c.value}</p>
                    <p className="text-xs font-semibold text-[#64748B] mt-1">{c.sub}</p>
                  </button>
                ))}
              </div>

              {/* Next Action & Children Needing Gentle Support */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-[26px] border border-[#DCEAE7] p-5 space-y-3">
                  <h3 className="font-display font-bold text-lg text-[#21635B]">
                    Những bé cần cô quan tâm, gợi ý thêm
                  </h3>
                  {overviewStats.needSupportChildren.length === 0 ? (
                    <p className="text-sm font-semibold text-[#64748B]">
                      Các bé đều đang khám phá rất tự tin và vui vẻ. Cô có thể mở thêm hoạt động trải nghiệm mới cho lớp!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {overviewStats.needSupportChildren.map((child) => (
                        <div
                          key={child.id}
                          className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]"
                        >
                          <span className="font-display font-bold text-sm text-[#1E293B]">
                            {child.avatarEmoji} {child.name} ({AGE_LABELS[child.ageGroup]})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectChild(child.id);
                              setSection('journey');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white text-[#B45309] text-xs font-bold border border-[#FCD34D] cursor-pointer"
                          >
                            Xem hành trình
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-[26px] border border-[#DCEAE7] p-5 space-y-3">
                  <h3 className="font-display font-bold text-lg text-[#21635B]">
                    Gợi ý việc cô có thể làm ngay
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSection('children')}
                      className="p-3.5 rounded-2xl bg-[#F2FBF9] hover:bg-[#E0F5F1] text-left border border-[#BDE5DF] cursor-pointer"
                    >
                      <p className="font-display font-bold text-sm text-[#21635B]">Tạo mã kết nối cho gia đình</p>
                      <p className="text-xs font-semibold text-[#64748B]">Gửi mã riêng để ba mẹ xem hành trình bé</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('assign')}
                      className="p-3.5 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-left border border-[#BFDBFE] cursor-pointer"
                    >
                      <p className="font-display font-bold text-sm text-[#1D4ED8]">Gửi bộ hoạt động tuần này</p>
                      <p className="text-xs font-semibold text-[#64748B]">Chọn bài trong {allActivities.length} học liệu</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('observe')}
                      className="p-3.5 rounded-2xl bg-[#FDF4FF] hover:bg-[#FAE8FF] text-left border border-[#F0ABFC] cursor-pointer"
                    >
                      <p className="font-display font-bold text-sm text-[#86198F]">Ghi nhận quan sát hôm nay</p>
                      <p className="text-xs font-semibold text-[#64748B]">Lưu 3 mức độ & chọn chia sẻ gia đình</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('dossier')}
                      className="p-3.5 rounded-2xl bg-[#FFF7ED] hover:bg-[#FFEDD5] text-left border border-[#FED7AA] cursor-pointer"
                    >
                      <p className="font-display font-bold text-sm text-[#9A3412]">In phiếu ghi nhận hành trình</p>
                      <p className="text-xs font-semibold text-[#64748B]">6 mẫu phiếu thương hiệu Sơn Ca</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: CÁC BÉ CỦA CÔ + MÃ KẾT NỐI GIA ĐÌNH */}
          {section === 'children' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-2xl text-[#21635B]">
                    Các bé của cô ({activeChildren.length})
                  </h2>
                  <p className="text-sm font-semibold text-[#64748B]">
                    Thêm hồ sơ bé, phân nhóm học tập, xem hành trình và tạo mã kết nối riêng tư có thời hạn gửi cho phụ huynh.
                  </p>
                </div>
                {state.hasSampleData && (
                  <button
                    type="button"
                    onClick={onClearSampleData}
                    className="px-4 py-2 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-bold cursor-pointer"
                  >
                    Xóa dữ liệu mẫu để bắt đầu lớp thật
                  </button>
                )}
              </div>

              {/* Add Child Form */}
              <form
                onSubmit={handleCreateChildSubmit}
                className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4"
              >
                <h3 className="font-display font-bold text-base text-[#21635B] flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Thêm hồ sơ bé mới
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Tên gọi thân mật của bé (VD: Bé Bông)"
                    className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                  />
                  <select
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value as AgeGroup)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold bg-white"
                  >
                    <option value="3-4">Bé 3–4 tuổi</option>
                    <option value="4-5">Bé 4–5 tuổi</option>
                    <option value="5-6">Bé 5–6 tuổi</option>
                  </select>
                  <input
                    type="text"
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    placeholder="Tên lớp (VD: Lớp Chồi 1)"
                    className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                  />
                  <input
                    type="text"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    placeholder="Nhóm (VD: Nhóm Hoa Nắng)"
                    className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[#64748B] mr-1">Biểu tượng:</span>
                    {AVATAR_OPTIONS.map((emo) => (
                      <button
                        key={emo}
                        type="button"
                        onClick={() => setNewAvatar(emo)}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer border ${
                          newAvatar === emo
                            ? 'bg-[#EAF7F5] border-[#328A80]'
                            : 'bg-white border-[#E2E8F0]'
                        }`}
                      >
                        {emo}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-[#328A80] hover:bg-[#246E66] text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Lưu hồ sơ bé
                  </button>
                </div>
              </form>

              {/* Search & Children Cards */}
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={childSearch}
                  onChange={(e) => setChildSearch(e.target.value)}
                  placeholder="Tìm theo tên bé, lớp hoặc nhóm..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredChildren.map((child) => {
                  const activeCodes = state.pairingCodes.filter(
                    (pc) =>
                      pc.childId === child.id &&
                      !pc.revoked &&
                      Date.parse(pc.expiresAt) > Date.now()
                  );
                  const linkedCaregivers = state.caregiverLinks.filter(
                    (l) => l.childId === child.id && !l.revoked
                  );
                  return (
                    <div
                      key={child.id}
                      className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 space-y-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-14 h-14 rounded-2xl bg-[#EAF7F5] flex items-center justify-center text-3xl shrink-0">
                            {child.avatarEmoji}
                          </span>
                          <div>
                            <h3 className="font-display font-bold text-lg text-[#1E293B]">
                              {child.name}
                            </h3>
                            <p className="text-xs font-semibold text-[#64748B]">
                              {AGE_LABELS[child.ageGroup]}
                              {child.className ? ` · ${child.className}` : ''}
                              {child.groupName ? ` · ${child.groupName}` : ''}
                            </p>
                            <p className="text-xs font-bold text-[#328A80] mt-0.5">
                              {child.records.length} hoạt động hoàn thành · {child.garden.length} mầm xanh
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectChild(child.id);
                              setSection('journey');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#EAF7F5] text-[#21635B] text-xs font-bold cursor-pointer"
                          >
                            Hành trình
                          </button>
                          {confirmDeleteChildId === child.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteChild(child.id);
                                setConfirmDeleteChildId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                            >
                              Xác nhận xóa
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteChildId(child.id)}
                              className="p-2 rounded-xl bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                              title="Xóa hồ sơ bé"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Pairing Code Management Box */}
                      <div className="rounded-2xl bg-[#FFFDF8] border border-[#E5DFD2] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#21635B] flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5" />
                            Mã kết nối riêng cho gia đình (hiệu lực 14 ngày)
                          </span>
                          <button
                            type="button"
                            onClick={() => onGeneratePairingCode(child)}
                            className="px-3 py-1.5 rounded-xl bg-[#328A80] hover:bg-[#246E66] text-white text-xs font-bold cursor-pointer"
                          >
                            + Tạo mã mới
                          </button>
                        </div>

                        {activeCodes.length === 0 ? (
                          <p className="text-xs font-semibold text-[#64748B]">
                            Chưa có mã kết nối đang hoạt động. Bấm “Tạo mã mới” để cấp mã riêng gửi cho ba mẹ bé.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {activeCodes.map((pc) => (
                              <div
                                key={pc.code}
                                className="flex items-center justify-between gap-2 bg-white border border-[#99D6CE] rounded-xl px-3 py-2"
                              >
                                <div>
                                  <span className="font-display font-bold text-base tracking-widest text-[#21635B]">
                                    {pc.code}
                                  </span>
                                  <span className="block text-[11px] font-semibold text-[#64748B]">
                                    Hết hạn: {pc.expiresAt.slice(0, 10)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCode(pc.code)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedCode === pc.code ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" /> Đã chép
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" /> Chép mã
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onRevokePairingCode(pc.code)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FEE2E2] text-[#B91C1C] text-xs font-bold cursor-pointer"
                                  >
                                    Thu hồi
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {linkedCaregivers.length > 0 && (
                          <p className="text-[11px] font-bold text-[#15803D]">
                            ✓ Gia đình đã kết nối: {linkedCaregivers.map((l) => `${l.parentName} (${l.relationship})`).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODULE 3: KHO HỌC LIỆU CỦA CÔ (ALL 391+ ACTIVITIES) */}
          {section === 'library' && (
            <div className="space-y-5">
              <div className="bg-white rounded-[28px] border border-[#DCEAE7] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-2xl text-[#21635B]">
                      Kho học liệu tương tác ({allActivities.length} hoạt động)
                    </h2>
                    <p className="text-sm font-semibold text-[#64748B]">
                      Gồm {allActivities.length - state.customActivities.length} học liệu chuẩn mầm non và {state.customActivities.length} học liệu cô tự sáng tạo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('creator')}
                    className="px-4 py-2.5 rounded-2xl bg-[#328A80] text-white font-display font-bold text-sm cursor-pointer shrink-0"
                  >
                    + Tạo học liệu mới
                  </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  <input
                    type="text"
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    placeholder="Tìm tên, chủ đề, mục tiêu..."
                    className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold"
                  />
                  <select
                    value={libWorld}
                    onChange={(e) =>
                      setLibWorld(e.target.value === 'all' ? 'all' : (Number(e.target.value) as WorldId))
                    }
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
                  >
                    <option value="all">12 Thế giới</option>
                    {WORLDS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.emoji} {w.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={libAge}
                    onChange={(e) => setLibAge(e.target.value as AgeGroup | 'all')}
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
                  >
                    <option value="all">Mọi độ tuổi</option>
                    <option value="3-4">3–4 tuổi</option>
                    <option value="4-5">4–5 tuổi</option>
                    <option value="5-6">5–6 tuổi</option>
                  </select>
                  <select
                    value={libDomain}
                    onChange={(e) => setLibDomain(e.target.value as DevDomain | 'all')}
                    className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
                  >
                    <option value="all">Mọi lĩnh vực</option>
                    {(Object.keys(DOMAIN_LABELS) as DevDomain[]).map((d) => (
                      <option key={d} value={d}>
                        {DOMAIN_LABELS[d]}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2">
                    <select
                      value={libDiff}
                      onChange={(e) => setLibDiff(e.target.value as DifficultyLevel | 'all')}
                      className="flex-1 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
                    >
                      <option value="all">Mọi mức độ</option>
                      {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map((d) => (
                        <option key={d} value={d}>
                          {DIFFICULTY_LABELS[d]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setLibOnlyFav((v) => !v)}
                      className={`p-2 rounded-xl border cursor-pointer ${
                        libOnlyFav
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                          : 'bg-white border-[#CBD5E1] text-[#64748B]'
                      }`}
                      title="Lọc hoạt động yêu thích"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-xs font-bold text-[#64748B]">
                Đang hiển thị {Math.min(filteredLibrary.length, 60)} / {filteredLibrary.length} hoạt động phù hợp
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLibrary.slice(0, 60).map((act) => {
                  const world = getWorldMeta(act.worldId);
                  const isFav = state.teacherSettings.favoriteActivityIds.includes(act.id);
                  return (
                    <div
                      key={act.id}
                      className="bg-white rounded-[24px] border border-[#DCEAE7] p-4 flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-[#328A80]">
                            {world.emoji} {world.shortName} · {DIFFICULTY_LABELS[act.difficulty]}
                          </span>
                          <span className="text-[#64748B]">
                            {act.ageGroups.join(', ')} tuổi
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base text-[#1E293B]">
                          {act.title}
                        </h3>
                        <p className="text-xs font-semibold text-[#64748B] line-clamp-2">
                          Mục tiêu: {act.educationalGoal}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onLaunchActivity(act, [act], true)}
                            className="px-3 py-1.5 rounded-xl bg-[#328A80] hover:bg-[#246E66] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" /> Chơi thử
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateActivity(act)}
                            className="px-3 py-1.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-bold cursor-pointer"
                          >
                            Nhân bản
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(act.id)}
                            className={`p-1.5 rounded-xl cursor-pointer ${
                              isFav ? 'bg-[#FEF3C7] text-[#D97706]' : 'bg-[#F1F5F9] text-[#94A3B8]'
                            }`}
                            title="Đánh dấu yêu thích"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                          {act.isCustom && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomActivity(act.id)}
                              className="p-1.5 rounded-xl bg-[#FEE2E2] text-[#B91C1C] cursor-pointer"
                              title="Xóa học liệu cô tạo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODULE 4: CÔ SÁNG TẠO TRÒ CHƠI */}
          {section === 'creator' && (
            <TeacherNoCodeCreator
              customActivities={state.customActivities}
              onSaveCustomActivity={onSaveCustomActivity}
              onDeleteCustomActivity={onDeleteCustomActivity}
              onPlayActivity={(act, pres) => onLaunchActivity(act, [act], Boolean(pres))}
            />
          )}

          {/* MODULE 5: CÔ SÁNG TẠO CÙNG AI */}
          {section === 'ai_creator' && (
            <div className="space-y-4">
              <div className="bg-[#EAF7F5] border border-[#99D6CE] rounded-2xl p-4 text-xs sm:text-sm font-bold text-[#21635B]">
                Bảo vệ quyền riêng tư trẻ em: Khi cô tạo gợi ý bằng AI, chỉ chủ đề và độ tuổi sư phạm được sử dụng — tuyệt đối không gửi tên thật hay thông tin cá nhân của bé. Cô luôn xem trước và xác nhận trước khi lưu.
              </div>
              <TeacherAiStudio
                activeChild={activeChild}
                observations={state.observations}
                onSaveCustomActivity={onSaveCustomActivity}
                onUpdateFamilyNote={onUpdateFamilyNote}
                onPreviewActivity={(act) => onLaunchActivity(act, [act], true)}
              />
            </div>
          )}

          {/* MODULE 6: CÔ CHUẨN BỊ HOẠT ĐỘNG */}
          {section === 'assign' && (
            <TeacherAssignmentComposer
              childrenList={state.children}
              allActivities={allActivities}
              assignments={state.assignments}
              onSendAssignments={onSendAssignments}
              onDeleteAssignment={onDeleteAssignment}
              onPreviewActivity={(act) => onLaunchActivity(act, [act], true)}
            />
          )}

          {/* MODULE 7: HÀNH TRÌNH CỦA TỪNG BÉ */}
          {section === 'journey' && (
            <ChildJourneyDetailPanel
              childrenList={activeChildren}
              selectedChildId={activeChild.id}
              onSelectChild={onSelectChild}
              assignments={state.assignments}
              sessions={state.sessions}
              observations={state.observations}
              artworks={state.artworks}
              familyLogs={state.familyLogs}
            />
          )}

          {/* MODULE 8: SỰ TIẾN BỘ CỦA CÁC BÉ */}
          {section === 'progress' && (
            <ChildrenProgressChartsPanel
              childrenList={state.children}
              observations={state.observations}
              familyLogs={state.familyLogs}
            />
          )}

          {/* MODULE 9: CÔ GHI NHẬN */}
          {section === 'observe' && (
            <TeacherObservationPanel
              childrenList={state.children}
              observations={state.observations}
              artworks={state.artworks}
              onAddObservation={onAddObservation}
            />
          )}

          {/* MODULE 10: KẾT NỐI GIA ĐÌNH */}
          {section === 'family_connect' && (
            <FamilyConnectionPanel
              childrenList={state.children}
              messages={state.messages}
              familyLogs={state.familyLogs}
              teacherName={state.brand.authorTitleName}
              onSendMessage={onSendMessage}
            />
          )}

          {/* MODULE 11: CÔ VÀ BÉ CÙNG KHÁM PHÁ (CLASSROOM PRESENTATION MODE) */}
          {section === 'classroom' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-[#0284C7] to-[#328A80] text-white rounded-[30px] p-6 space-y-2">
                <h2 className="font-display font-bold text-2xl flex items-center gap-2">
                  <Presentation className="w-6 h-6" />
                  Chế độ trình chiếu: Cô và bé cùng khám phá
                </h2>
                <p className="text-sm font-semibold text-[#E0F2FE]">
                  Dùng trực tiếp trên màn hình lớn / bảng tương tác cùng cả lớp mà không cần chọn hồ sơ từng bé. Kết quả trình chiếu tập thể sẽ không ghi nhầm vào hồ sơ riêng của bất kỳ bé nào.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={presSearch}
                  onChange={(e) => setPresSearch(e.target.value)}
                  placeholder="Tìm nhanh trò chơi để mở lên màn hình lớp..."
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
                <select
                  value={presWorld}
                  onChange={(e) =>
                    setPresWorld(e.target.value === 'all' ? 'all' : (Number(e.target.value) as WorldId))
                  }
                  className="px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                >
                  <option value="all">Tất cả 12 thế giới</option>
                  {WORLDS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.emoji} {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {presentationActivities.map((act) => {
                  const world = getWorldMeta(act.worldId);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => onLaunchActivity(act, presentationActivities, true)}
                      className="text-left bg-white rounded-[24px] border-2 border-[#DCEAE7] hover:border-[#0284C7] p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-[#0284C7]">
                          {world.emoji} {world.shortName}
                        </p>
                        <p className="font-display font-bold text-base text-[#1E293B]">
                          {act.title}
                        </p>
                        <p className="text-xs font-semibold text-[#64748B] line-clamp-2">
                          {act.educationalGoal}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#328A80]">
                        <Play className="w-4 h-4" /> Trình chiếu toàn màn hình
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODULE 12: HÀNH TRÌNH GIÁO DỤC + PHIẾU + BẢN ĐỒ + THƯƠNG HIỆU */}
          {section === 'dossier' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2 no-print">
                {(
                  [
                    { id: 'evidence', label: 'Hồ sơ hành trình giáo dục', icon: FileCheck2 },
                    { id: 'certificates', label: 'Phiếu ghi nhận hành trình (6 mẫu)', icon: Award },
                    { id: 'curriculum', label: 'Bản đồ kiến thức 3–6 tuổi', icon: LayoutGrid },
                    { id: 'voice', label: 'Kiểm tra lời cô', icon: Volume2 },
                    { id: 'brand', label: 'Thương hiệu & Cài đặt lớp', icon: Sparkles },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDossierTab(t.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-display font-bold cursor-pointer ${
                        dossierTab === t.id
                          ? 'bg-[#328A80] text-white'
                          : 'bg-white border border-[#DCEAE7] text-[#334155]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {dossierTab === 'evidence' && (
                <div className="space-y-5">
                  <EducationDossierPanel state={state} allActivities={allActivities} />
                  {/* Local JSON Backup & Restore */}
                  <div className="bg-white rounded-[26px] border border-[#DCEAE7] p-5 flex flex-wrap items-center justify-between gap-3 no-print">
                    <div>
                      <p className="font-display font-bold text-sm text-[#21635B]">
                        Sao lưu & khôi phục dữ liệu dự phòng (JSON)
                      </p>
                      <p className="text-xs font-semibold text-[#64748B]">
                        Tải bản sao lưu toàn bộ lớp học về máy tính hoặc nhập lại từ bản sao lưu trước đó.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportStateAsJson(state)}
                        className="px-4 py-2 rounded-xl bg-[#EAF7F5] text-[#21635B] text-xs font-bold cursor-pointer"
                      >
                        Tải bản sao lưu JSON
                      </button>
                      <label className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-[#334155] text-xs font-bold cursor-pointer">
                        Khôi phục JSON
                        <input
                          type="file"
                          accept="application/json"
                          onChange={handleImportJsonFile}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {dossierTab === 'certificates' && (
                <DiscoveryCertificateStudio
                  brand={state.brand}
                  childrenList={activeChildren}
                  activeChild={activeChild}
                  onSelectChild={onSelectChild}
                />
              )}

              {dossierTab === 'curriculum' && (
                <TeacherCurriculumMap
                  allActivities={allActivities}
                  initialAgeGroup={activeChild.ageGroup}
                  onLaunchActivity={(act, queue, pres) =>
                    onLaunchActivity(act, queue, Boolean(pres))
                  }
                />
              )}

              {dossierTab === 'brand' && (
                <div className="space-y-5">
                  <div className="bg-white rounded-[26px] border border-[#DCEAE7] p-5 flex flex-wrap items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#1E293B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={state.teacherSettings.showEnglishWorld}
                        onChange={(e) =>
                          onUpdateTeacherSettings({ showEnglishWorld: e.target.checked })
                        }
                        className="w-5 h-5 accent-[#328A80]"
                      />
                      Hiển thị Thế giới 9: Bé vui cùng Tiếng Anh
                    </label>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
                      <span>Nhắc nghỉ mắt sau:</span>
                      <select
                        value={state.teacherSettings.screenTimeReminderMinutes}
                        onChange={(e) =>
                          onUpdateTeacherSettings({
                            screenTimeReminderMinutes: Number(e.target.value),
                          })
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold"
                      >
                        <option value={10}>10 phút</option>
                        <option value={15}>15 phút</option>
                        <option value={20}>20 phút</option>
                        <option value={30}>30 phút</option>
                      </select>
                    </div>
                  </div>
                  <TeacherBrandManager
                    brand={state.brand}
                    inclusive={state.inclusive}
                    onUpdateBrand={onUpdateBrand}
                    onResetBrand={onResetBrand}
                  />
                </div>
              )}

              {dossierTab === 'voice' && (
                <TeacherVoiceCheckPanel
                  brand={state.brand}
                  allActivities={allActivities}
                  inclusive={state.inclusive}
                  onUpdateInclusive={onUpdateInclusive}
                />
              )}
            </div>
          )}

          <BrandFooter brand={state.brand} onOpenAbout={onOpenAbout} />
        </div>
      </div>
    </div>
  );
};
