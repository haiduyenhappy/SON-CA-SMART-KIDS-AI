import React, { useMemo, useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Flower2,
  Home,
  LogOut,
  MailOpen,
  Palette,
  Play,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActivityItem,
  ActivitySessionRecord,
  ArtworkItem,
  AssignedActivity,
  BrandProfile,
  ChildProfile,
  ChildSessionMode,
  InclusiveSettings,
  WorldId,
} from '../types/app';
import { getWorldMeta, WORLDS } from '../data/worlds';
import { AGE_LABELS, buildRecommendedActivities } from '../utils/storage';
import type { SpeechTone } from '../utils/audio';
import { SonCaLogo } from '../components/SonCaLogo';
import { SonCaMascot } from '../components/SonCaMascot';
import { WorldIllustration3D } from '../components/WorldIllustration3D';
import { BrandFooter } from '../components/BrandFooter';
import { VoiceSpeakerButton } from '../components/VoiceSpeakerButton';
import { WorldsHubView } from './WorldsHubView';
import { GrowthGardenView } from './GrowthGardenView';

export type ChildSubTab = 'home' | 'assigned' | 'explore' | 'garden' | 'artworks';

interface ChildSpaceViewProps {
  brand: BrandProfile;
  mode: ChildSessionMode;
  activeChild: ChildProfile;
  allActivities: ActivityItem[];
  assignments: AssignedActivity[];
  sessions: ActivitySessionRecord[];
  artworks: ArtworkItem[];
  showEnglishWorld: boolean;
  inclusive: InclusiveSettings;
  onToggleSound: () => void;
  onOpenInclusive: () => void;
  onStartActivity: (
    activity: ActivityItem,
    queue?: ActivityItem[],
    assignment?: AssignedActivity
  ) => void;
  onDeleteArtwork: (id: string) => void;
  onSpeakText: (
    text: string,
    tone?: SpeechTone,
    customAudioUrl?: string,
    sourceId?: string
  ) => void;
  onOpenAbout: () => void;
  onExitSpace: () => void;
}

export const ChildSpaceView: React.FC<ChildSpaceViewProps> = ({
  brand,
  mode,
  activeChild,
  allActivities,
  assignments,
  sessions,
  artworks,
  showEnglishWorld,
  inclusive,
  onToggleSound,
  onOpenInclusive,
  onStartActivity,
  onDeleteArtwork,
  onSpeakText,
  onOpenAbout,
  onExitSpace,
}) => {
  const [tab, setTab] = useState<ChildSubTab>('home');
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId | null>(null);
  const [previewArt, setPreviewArt] = useState<ArtworkItem | null>(null);

  const childAssignments = useMemo(() => {
    if (mode === 'guest') return [];
    return assignments
      .filter((a) => a.childId === activeChild.id)
      .sort((a, b) => a.orderIndex - b.orderIndex || b.createdAt.localeCompare(a.createdAt));
  }, [assignments, activeChild.id, mode]);

  const notStartedAsg = useMemo(
    () => childAssignments.filter((a) => a.status === 'chua_kham_pha'),
    [childAssignments]
  );
  const inProgressAsg = useMemo(
    () => childAssignments.filter((a) => a.status === 'dang_kham_pha'),
    [childAssignments]
  );
  const completedAsg = useMemo(
    () => childAssignments.filter((a) => a.status === 'da_kham_pha'),
    [childAssignments]
  );

  const pendingCount = notStartedAsg.length + inProgressAsg.length;

  const latestInProgress = useMemo(() => {
    if (mode === 'guest') return null;
    if (inProgressAsg.length > 0) {
      const asg = inProgressAsg[0];
      const act = allActivities.find((a) => a.id === asg.activityId);
      if (act) return { activity: act, assignment: asg };
    }
    const pausedSess = sessions.find(
      (s) => s.childId === activeChild.id && (s.status === 'in_progress' || s.status === 'paused')
    );
    if (pausedSess) {
      const act = allActivities.find((a) => a.id === pausedSess.activityId);
      if (act) return { activity: act, assignment: undefined };
    }
    return null;
  }, [mode, inProgressAsg, sessions, activeChild.id, allActivities]);

  const recommended = useMemo(
    () => buildRecommendedActivities(activeChild, allActivities, showEnglishWorld),
    [activeChild, allActivities, showEnglishWorld]
  );

  const visibleWorlds = useMemo(
    () => WORLDS.filter((w) => showEnglishWorld || w.id !== 9),
    [showEnglishWorld]
  );

  const childArtworks = useMemo(
    () => (mode === 'guest' ? [] : artworks.filter((a) => a.childId === activeChild.id)),
    [artworks, activeChild.id, mode]
  );

  const launchAssignment = (asg: AssignedActivity) => {
    const act = allActivities.find((a) => a.id === asg.activityId);
    if (!act) return;
    const queueActs = childAssignments
      .map((item) => allActivities.find((a) => a.id === item.activityId))
      .filter((x): x is ActivityItem => Boolean(x));
    onStartActivity(act, queueActs.length > 0 ? queueActs : [act], asg);
  };

  const navItems: { id: ChildSubTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Trang của bé', icon: Home },
    { id: 'assigned', label: 'Cô gửi bé', icon: MailOpen, badge: pendingCount },
    { id: 'explore', label: 'Bé khám phá', icon: Compass },
    { id: 'garden', label: 'Vườn của bé', icon: Flower2 },
    { id: 'artworks', label: 'Sản phẩm của bé', icon: Palette },
  ];

  const greetingText =
    mode === 'guest'
      ? 'Chào bạn nhỏ dễ thương! Hôm nay chúng mình cùng khám phá 12 thế giới kỳ diệu nhé!'
      : `Chào ${activeChild.name}! ${
          pendingCount > 0
            ? `Cô Nhung có gửi ${pendingCount} hoạt động thú vị cho bé hôm nay đó!`
            : 'Hôm nay bé muốn khám phá thế giới kỳ diệu nào cùng bạn Sơn Ca?'
        }`;

  // Privacy-safe spoken greeting: avoids transmitting child's personal name to server TTS
  const spokenGreetingText =
    mode === 'guest'
      ? greetingText
      : pendingCount > 0
      ? `Chào bé yêu! Cô Nhung có gửi ${pendingCount} hoạt động thú vị cho bé hôm nay đó!`
      : 'Chào bé yêu! Hôm nay bé muốn khám phá thế giới kỳ diệu nào cùng bạn Sơn Ca?';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E5F3FF]/70 via-[#FFFDF8] to-[#E3F3E9]/70">
      {/* Dedicated Child Space Header — Pure Child Experience */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b-2 border-[#B9E2FA] shadow-[0_8px_24px_-12px_rgba(32,107,96,0.18)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Child identity badge */}
          <button
            type="button"
            onClick={() => setTab('home')}
            className="inline-flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <SonCaLogo size="sm" customLogoDataUrl={brand.customLogoDataUrl} />
            <div className="text-left leading-tight">
              <p className="font-display font-bold text-sm sm:text-base text-[#0369A1] flex items-center gap-1.5">
                <span>{mode === 'guest' ? '🌟 Bé Khám Phá (Khách)' : `${activeChild.avatarEmoji} ${activeChild.name}`}</span>
              </p>
              <p className="text-[11px] font-bold text-[#15803D]">
                {mode === 'guest'
                  ? 'Chế độ trải nghiệm tự do'
                  : `${AGE_LABELS[activeChild.ageGroup]}${activeChild.className ? ` · ${activeChild.className}` : ''}`}
              </p>
            </div>
          </button>

          {/* 5-Item Child Desktop Nav */}
          <nav aria-label="Điều hướng của bé" className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === 'explore') setSelectedWorldId(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-display font-bold text-sm transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'text-[#334155] hover:bg-[#E0F2FE] hover:text-[#0369A1]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                        active ? 'bg-[#FDE047] text-[#1E293B]' : 'bg-[#F97316] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Sound, Inclusive, Exit */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] flex items-center justify-center cursor-pointer"
              aria-label={inclusive.soundEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
            >
              {inclusive.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-[#64748B]" />}
            </button>
            <button
              type="button"
              onClick={onOpenInclusive}
              className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0] flex items-center justify-center cursor-pointer"
              aria-label="Âm thanh cùng bé và hỗ trợ hiển thị"
              title="Âm thanh cùng bé & Tùy chỉnh thân thiện"
            >
              <Accessibility className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onExitSpace}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] font-display font-bold text-xs sm:text-sm cursor-pointer"
              title="Về màn hình chào mừng"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Đổi góc</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet 5-Item Child Nav */}
        <div className="flex lg:hidden items-center justify-around border-t border-[#E0F2FE] px-1.5 py-1.5 gap-1">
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
                className={`relative flex-1 min-h-[42px] flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                  active ? 'bg-[#0284C7] text-white' : 'text-[#475569]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full">{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span className="absolute top-0.5 right-1.5 w-4 h-4 rounded-full bg-[#F97316] text-white text-[10px] flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* TAB 1: TRANG CỦA BÉ */}
        {tab === 'home' && (
          <div className="space-y-8">
            {/* Hero Greeting Card */}
            <section className="bg-gradient-to-br from-white via-[#F8FDFF] to-[#EDF9F2] rounded-[32px] border-2 border-[#B9E2FA] p-5 sm:p-7 shadow-[0_18px_38px_-18px_rgba(32,107,96,0.2)] flex flex-col md:flex-row items-center gap-5">
              <div className="shrink-0">
                <SonCaMascot
                  mood="chao"
                  size="lg"
                  avatarOnly
                  reduceMotion={inclusive.reduceMotion}
                  customMascotDataUrl={brand.customMascotDataUrl}
                  onSpeak={() =>
                    onSpeakText(spokenGreetingText, 'greeting', undefined, 'child-space-greeting')
                  }
                />
              </div>

              <div className="flex-1 text-center md:text-left space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0E5E8A]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F5C76B]" />
                  {mode === 'guest'
                    ? 'Chế độ trải nghiệm tự do'
                    : `Không gian học vui của ${activeChild.name}`}
                </p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#206B60] leading-snug">
                  {greetingText}
                </h1>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                  <VoiceSpeakerButton
                    sourceId="child-space-greeting"
                    onClick={() =>
                      onSpeakText(spokenGreetingText, 'greeting', undefined, 'child-space-greeting')
                    }
                    label="Nghe bạn Sơn Ca"
                    size="md"
                    variant="sky"
                    reduceMotion={inclusive.reduceMotion}
                    className="!rounded-2xl font-display"
                  />

                  {latestInProgress && (
                    <button
                      type="button"
                      onClick={() =>
                        onStartActivity(
                          latestInProgress.activity,
                          [latestInProgress.activity],
                          latestInProgress.assignment
                        )
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm shadow-sm cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      Tiếp tục hoạt động đang làm
                    </button>
                  )}

                  {pendingCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('assigned')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-sm shadow-sm cursor-pointer"
                    >
                      <MailOpen className="w-4 h-4" />
                      Mở {pendingCount} hoạt động cô gửi bé
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Quick Section: Cô gửi bé */}
            {childAssignments.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] flex items-center gap-2">
                      <MailOpen className="w-6 h-6 text-[#16A34A]" />
                      Hoạt động cô Nhung gửi bé
                    </h2>
                    <p className="text-sm font-semibold text-[#64748B]">
                      Chạm vào thẻ hình để cùng bạn Sơn Ca khám phá ngay nhé!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('assigned')}
                    className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Xem tất cả ({childAssignments.length})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[...inProgressAsg, ...notStartedAsg, ...completedAsg]
                    .slice(0, 3)
                    .map((asg) => {
                      const world = getWorldMeta(asg.worldId);
                      return (
                        <div
                          key={asg.id}
                          className="bg-white rounded-[28px] border-2 border-[#BBF7D0] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                        >
                          <div className="relative h-36">
                            <WorldIllustration3D
                              world={world}
                              className="h-36 rounded-none"
                              reduceMotion={inclusive.reduceMotion}
                            />
                            <span
                              className={`absolute top-3 left-3 px-3 py-1 rounded-xl text-xs font-bold shadow-sm ${
                                asg.status === 'da_kham_pha'
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : asg.status === 'dang_kham_pha'
                                  ? 'bg-[#FEF3C7] text-[#B45309]'
                                  : 'bg-white/95 text-[#0369A1]'
                              }`}
                            >
                              {asg.status === 'da_kham_pha'
                                ? '✓ Bé đã khám phá'
                                : asg.status === 'dang_kham_pha'
                                ? '⏳ Bé đang khám phá'
                                : '✨ Cô vừa gửi'}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-[#16A34A]">{asg.topic || world.shortName}</p>
                              <h3 className="font-display font-bold text-base text-[#1E293B]">
                                {asg.activityTitle}
                              </h3>
                              {asg.teacherNote && (
                                <p className="text-xs font-semibold text-[#475569] line-clamp-2">
                                  “{asg.teacherNote}”
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => launchAssignment(asg)}
                              className="w-full py-2.5 px-4 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Play className="w-4 h-4" />
                              {asg.status === 'dang_kham_pha'
                                ? 'Tiếp tục ngay'
                                : asg.status === 'da_kham_pha'
                                ? 'Chơi lại lần nữa'
                                : 'Khám phá ngay'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            )}

            {/* Today's Recommended Activities */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B]">
                    Gợi ý vui chơi hôm nay cho bé
                  </h2>
                  <p className="text-sm font-semibold text-[#64748B]">
                    Phù hợp với {AGE_LABELS[activeChild.ageGroup]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommended.slice(0, 6).map((act) => {
                  const world = getWorldMeta(act.worldId);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => onStartActivity(act, recommended)}
                      className="group text-left bg-white rounded-[26px] border-2 border-[#E2E8F0] hover:border-[#0284C7] p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
                    >
                      <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0">
                        <WorldIllustration3D
                          world={world}
                          className="w-20 h-20"
                          reduceMotion={inclusive.reduceMotion}
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[11px] font-bold text-[#0284C7] truncate">
                          {world.emoji} {world.shortName}
                        </p>
                        <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] line-clamp-2">
                          {act.title}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                          Chơi ngay <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 12 Learning Worlds Grid Preview */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B]">
                    12 Thế giới khám phá kỳ diệu
                  </h2>
                  <p className="text-sm font-semibold text-[#64748B]">
                    Chọn một thế giới sắc màu để bé tự do trải nghiệm nhé!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWorldId(null);
                    setTab('explore');
                  }}
                  className="text-sm font-display font-bold text-[#0284C7] hover:underline cursor-pointer"
                >
                  Mở tất cả
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {visibleWorlds.map((world) => (
                  <button
                    key={world.id}
                    type="button"
                    onClick={() => {
                      setSelectedWorldId(world.id);
                      setTab('explore');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`toy-island group text-left bg-white rounded-[28px] border-2 ${world.borderSoft} hover:border-[#38BDF8] p-3 flex flex-col gap-2.5 cursor-pointer`}
                  >
                    <WorldIllustration3D
                      world={world}
                      className="h-32 sm:h-36"
                      reduceMotion={inclusive.reduceMotion}
                    />
                    <div className="px-1 pb-1">
                      <p className={`font-display font-bold text-sm sm:text-base ${world.accentText} leading-snug`}>
                        {world.name}
                      </p>
                      <p className="text-xs font-semibold text-[#64748B] line-clamp-1 mt-0.5">
                        {world.tagline}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Growth Garden Preview Card */}
            <section className="bg-gradient-to-r from-[#DCFCE7] via-[#F0FDF4] to-[#FEF9C3] rounded-[30px] border-2 border-[#86EFAC] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <p className="font-display font-bold text-xl text-[#166534] flex items-center justify-center sm:justify-start gap-2">
                  <Flower2 className="w-6 h-6 text-[#16A34A]" />
                  Vườn trưởng thành của bé ({activeChild.garden.length} mầm xanh & bông hoa)
                </p>
                <p className="text-sm font-semibold text-[#3F6212]">
                  Mỗi lần bé hoàn thành hoạt động, khu vườn lại nở thêm hoa đẹp, lá non và đón chú bướm xinh!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('garden')}
                className="px-6 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-sm shrink-0 cursor-pointer"
              >
                Ghé thăm Vườn của bé
              </button>
            </section>

            <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
          </div>
        )}

        {/* TAB 2: CÔ GỬI BÉ */}
        {tab === 'assigned' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[30px] border-2 border-[#BBF7D0] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <SonCaMascot
                  mood="doc_sach"
                  size="sm"
                  reduceMotion={inclusive.reduceMotion}
                  customMascotDataUrl={brand.customMascotDataUrl}
                />
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#1E293B]">
                    Hoạt động cô Nhung gửi bé
                  </h1>
                  <p className="text-sm font-semibold text-[#475569]">
                    {mode === 'guest'
                      ? 'Bé đang ở Chế độ khách. Khi kết nối hồ sơ của bé bằng mã cô giáo cấp, các hoạt động cô gửi sẽ hiện ngay tại đây.'
                      : `Cô đã chuẩn bị ${childAssignments.length} hoạt động dành riêng cho ${activeChild.name}.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('explore')}
                className="px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm cursor-pointer shrink-0"
              >
                Khám phá 12 thế giới
              </button>
            </div>

            {childAssignments.length === 0 ? (
              <div className="bg-white rounded-[30px] border-2 border-[#E2E8F0] p-10 text-center space-y-4">
                <p className="text-4xl">💌</p>
                <h2 className="font-display font-bold text-xl text-[#1E293B]">
                  Hiện chưa có hoạt động mới cô gửi
                </h2>
                <p className="text-sm font-semibold text-[#64748B] max-w-md mx-auto">
                  Bé có thể tự do khám phá 12 thế giới kỳ diệu hoặc chờ cô chuẩn bị hoạt động mới gửi về đây nhé!
                </p>
                <button
                  type="button"
                  onClick={() => setTab('explore')}
                  className="px-6 py-3 rounded-2xl bg-[#0284C7] text-white font-display font-bold text-sm cursor-pointer"
                >
                  Vào Bé khám phá ngay
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {(
                  [
                    {
                      title: 'Bé đang khám phá',
                      icon: Clock,
                      color: 'text-[#B45309]',
                      border: 'border-[#FDE68A]',
                      items: inProgressAsg,
                      cta: 'Tiếp tục ngay',
                      btnClass: 'bg-[#F59E0B] hover:bg-[#D97706]',
                    },
                    {
                      title: 'Bé chưa khám phá',
                      icon: Sparkles,
                      color: 'text-[#0369A1]',
                      border: 'border-[#BAE6FD]',
                      items: notStartedAsg,
                      cta: 'Khám phá ngay',
                      btnClass: 'bg-[#0284C7] hover:bg-[#0369A1]',
                    },
                    {
                      title: 'Bé đã khám phá',
                      icon: CheckCircle2,
                      color: 'text-[#15803D]',
                      border: 'border-[#BBF7D0]',
                      items: completedAsg,
                      cta: 'Chơi lại thật vui',
                      btnClass: 'bg-[#16A34A] hover:bg-[#15803D]',
                    },
                  ] as const
                ).map((group) => {
                  if (group.items.length === 0) return null;
                  const Icon = group.icon;
                  return (
                    <section key={group.title} className="space-y-4">
                      <h2 className={`font-display font-bold text-xl flex items-center gap-2 ${group.color}`}>
                        <Icon className="w-5 h-5" />
                        {group.title} ({group.items.length})
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {group.items.map((asg) => {
                          const world = getWorldMeta(asg.worldId);
                          return (
                            <div
                              key={asg.id}
                              className={`bg-white rounded-[28px] border-2 ${group.border} overflow-hidden shadow-sm flex flex-col`}
                            >
                              <WorldIllustration3D
                                world={world}
                                className="h-40 rounded-none"
                                reduceMotion={inclusive.reduceMotion}
                              />
                              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
                                    <span>{world.emoji} {world.shortName}</span>
                                    {asg.recommendedWindow && <span>{asg.recommendedWindow}</span>}
                                  </div>
                                  <h3 className="font-display font-bold text-lg text-[#1E293B]">
                                    {asg.activityTitle}
                                  </h3>
                                  {asg.teacherNote?.trim() && (
                                    <div className="bg-[#FFFDF5] rounded-2xl border border-[#FDE68A] p-3 flex items-start justify-between gap-2">
                                      <p className="text-xs font-semibold text-[#475569]">
                                        Lời cô: “{asg.teacherNote}”
                                      </p>
                                      <VoiceSpeakerButton
                                        sourceId={`asg-note-${asg.id}`}
                                        onClick={() =>
                                          onSpeakText(
                                            asg.teacherNote.trim() || asg.activityTitle,
                                            'instruction',
                                            undefined,
                                            `asg-note-${asg.id}`
                                          )
                                        }
                                        size="icon"
                                        variant="warm"
                                        reduceMotion={inclusive.reduceMotion}
                                        ariaLabel="Nghe lời cô hướng dẫn"
                                        showFeedbackBanner={false}
                                        className="!w-8 !h-8 !rounded-xl shrink-0"
                                      />
                                    </div>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => launchAssignment(asg)}
                                  className={`w-full py-3 px-4 rounded-2xl text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${group.btnClass}`}
                                >
                                  <Play className="w-4 h-4" />
                                  {group.cta}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
          </div>
        )}

        {/* TAB 3: BÉ KHÁM PHÁ (12 WORLDS, 391 ACTIVITIES) */}
        {tab === 'explore' && (
          <div className="space-y-6">
            <WorldsHubView
              activeChild={activeChild}
              allActivities={allActivities}
              showEnglishWorld={showEnglishWorld}
              selectedWorldId={selectedWorldId}
              inclusive={inclusive}
              onSelectWorld={(id) => {
                setSelectedWorldId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartActivity={(act, queue) => onStartActivity(act, queue)}
              onSpeakText={onSpeakText}
            />
            <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
          </div>
        )}

        {/* TAB 4: VƯỜN CỦA BÉ */}
        {tab === 'garden' && (
          <div className="space-y-6">
            <GrowthGardenView
              activeChild={activeChild}
              artworks={childArtworks}
              inclusive={inclusive}
              onGoExplore={() => setTab('explore')}
              onDeleteArtwork={onDeleteArtwork}
              onSpeakText={onSpeakText}
            />
            <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
          </div>
        )}

        {/* TAB 5: SẢN PHẨM CỦA BÉ */}
        {tab === 'artworks' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[30px] border-2 border-[#FED7AA] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h1 className="font-display font-bold text-2xl text-[#1E293B] flex items-center gap-2">
                  <Palette className="w-6 h-6 text-[#EA580C]" />
                  Triển lãm sản phẩm của bé
                </h1>
                <p className="text-sm font-semibold text-[#64748B]">
                  Lưu giữ những bức tranh tô màu, hình vẽ sáng tạo và tác phẩm đáng yêu bé đã thực hiện.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedWorldId(7);
                  setTab('explore');
                }}
                className="px-5 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-sm cursor-pointer shrink-0"
              >
                Vào Xưởng Nghệ thuật vẽ tranh
              </button>
            </div>

            {childArtworks.length === 0 ? (
              <div className="bg-white rounded-[30px] border-2 border-[#E2E8F0] p-10 text-center space-y-4">
                <p className="text-5xl">🎨</p>
                <h2 className="font-display font-bold text-xl text-[#1E293B]">
                  Phòng tranh của bé đang chờ bức vẽ đầu tiên!
                </h2>
                <p className="text-sm font-semibold text-[#64748B] max-w-md mx-auto">
                  Bé hãy ghé Xưởng Nghệ thuật tí hon để tô màu, vẽ tự do và bấm lưu tranh về triển lãm của mình nhé.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {childArtworks.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white rounded-[26px] border-2 border-[#FED7AA] overflow-hidden shadow-sm flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewArt(art)}
                      className="h-52 w-full bg-[#FFFBF5] overflow-hidden cursor-pointer"
                    >
                      <img
                        src={art.dataUrl}
                        alt={art.title}
                        className="w-full h-full object-contain p-2"
                      />
                    </button>
                    <div className="p-4 flex items-center justify-between gap-2 border-t border-[#FEF3C7]">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[#1E293B] truncate">
                          {art.title}
                        </p>
                        <p className="text-xs font-semibold text-[#64748B]">
                          {art.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={art.dataUrl}
                          download={`${art.title}.png`}
                          className="p-2 rounded-xl bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD]"
                          title="Tải tranh về máy"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteArtwork(art.id)}
                          className="p-2 rounded-xl bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] cursor-pointer"
                          title="Xóa tác phẩm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {previewArt && (
              <div
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setPreviewArt(null)}
              >
                <div
                  className="max-w-2xl w-full bg-white rounded-[30px] p-5 space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-[#1E293B]">
                      {previewArt.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPreviewArt(null)}
                      className="px-3 py-1.5 rounded-xl bg-[#F1F5F9] font-bold text-xs cursor-pointer"
                    >
                      Đóng
                    </button>
                  </div>
                  <img
                    src={previewArt.dataUrl}
                    alt={previewArt.title}
                    className="w-full max-h-[65vh] object-contain rounded-2xl bg-[#FFFDF8]"
                  />
                </div>
              </div>
            )}

            <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
          </div>
        )}
      </div>
    </div>
  );
};
