import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Home,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActivityItem,
  BrandProfile,
  GardenRewardKind,
  InclusiveSettings,
  SonCaMood,
} from '../../types/app';
import { getWorldMeta } from '../../data/worlds';
import { getMaterialAttribution } from '../../config/brand';
import { DIFFICULTY_LABELS, GARDEN_REWARD_META } from '../../utils/storage';
import {
  CELEBRATION_PHRASES,
  pickRandom,
  playCelebrationMelody,
  speakText,
  stopSpeaking,
} from '../../utils/audio';
import { SonCaMascot } from '../SonCaMascot';
import { SonCaLogo } from '../SonCaLogo';
import { TeacherCompanion } from '../TeacherCompanion';
import { TapSelectGame } from './TapSelectGame';
import { TouchCountGame } from './TouchCountGame';
import { MatchPairsGame } from './MatchPairsGame';
import { SortClassifyGame } from './SortClassifyGame';
import { SequenceOrderGame } from './SequenceOrderGame';
import { MemoryGame } from './MemoryGame';
import { StemLabGame } from './StemLabGame';
import { StorybookGame } from './StorybookGame';
import { ArtStudioGame } from './ArtStudioGame';
import { RobotGridGame } from './RobotGridGame';
import { MazeGame } from './MazeGame';
import { HotspotExploreGame } from './HotspotExploreGame';

interface ActivityPlayerProps {
  activity: ActivityItem;
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  presentationMode?: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onGoHome: () => void;
  onNextActivity?: () => void;
  hasNextActivity?: boolean;
  onSaveArtwork?: (title: string, dataUrl: string) => void;
  onFinishActivity: (stats: { attempts: number; usedHint: boolean }) => GardenRewardKind;
}

function getDefaultSonCaMood(activity: ActivityItem): SonCaMood {
  const kind = activity.payload.kind;
  if (kind === 'storybook' || activity.worldId === 6) return 'ke_chuyen';
  if (kind === 'stem_lab' || activity.worldId === 4) return 'khoa_hoc';
  if (kind === 'art_studio' || activity.worldId === 7) return 've_tranh';
  if (kind === 'robot_grid' || activity.worldId === 10) return 'robot';
  if (activity.worldId === 2 || activity.worldId === 9) return 'doc_sach';
  if (
    activity.worldId === 1 ||
    activity.worldId === 3 ||
    activity.worldId === 8 ||
    kind === 'sequence_order' ||
    kind === 'memory_game'
  ) {
    return 'suy_nghi';
  }
  return 'quan_sat';
}

export const ActivityPlayer: React.FC<ActivityPlayerProps> = ({
  activity,
  brand,
  inclusive,
  presentationMode = false,
  onToggleSound,
  onBack,
  onGoHome,
  onNextActivity,
  hasNextActivity,
  onSaveArtwork,
  onFinishActivity,
}) => {
  const [runKey, setRunKey] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintActive, setHintActive] = useState(false);
  const [mood, setMood] = useState<SonCaMood>(() => getDefaultSonCaMood(activity));
  const [mascotMessage, setMascotMessage] = useState(activity.voiceInstruction);
  const [completedReward, setCompletedReward] = useState<GardenRewardKind | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(presentationMode);
  const [showTeacherGuide, setShowTeacherGuide] = useState(false);

  const inclusiveRef = React.useRef(inclusive);
  inclusiveRef.current = inclusive;

  const world = getWorldMeta(activity.worldId);
  const showTeacherCompanion =
    activity.payload.kind === 'storybook' ||
    activity.payload.kind === 'stem_lab' ||
    showTeacherGuide;

  // Reset stage & speak instruction ONLY when switching to a different activity
  useEffect(() => {
    setRunKey((k) => k + 1);
    setAttempts(0);
    setHintActive(false);
    setCompletedReward(null);
    setMood(getDefaultSonCaMood(activity));
    setMascotMessage(activity.voiceInstruction);

    if (activity.payload.kind !== 'storybook') {
      speakText(activity.voiceInstruction, {
        enabled: inclusiveRef.current.soundEnabled,
        rate: inclusiveRef.current.speechRate,
        tone: 'instruction',
        customAudioDataUrl: activity.customAudioDataUrl,
      });
    } else {
      stopSpeaking();
    }

    return () => stopSpeaking();
  }, [activity]);

  // Immediately silence speech when sound is muted without resetting game progress
  useEffect(() => {
    if (!inclusive.soundEnabled) {
      stopSpeaking();
    }
  }, [inclusive.soundEnabled]);

  const handleSpeakInstruction = () => {
    setMood(completedReward ? 'chuc_mung' : getDefaultSonCaMood(activity));
    speakText(mascotMessage, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: completedReward ? 'encouragement' : hintActive ? 'hint' : 'instruction',
      customAudioDataUrl:
        mascotMessage === activity.voiceInstruction ? activity.customAudioDataUrl : undefined,
    });
  };

  const handleRequestHint = () => {
    setHintActive(true);
    setMood('quan_sat');
    setMascotMessage(activity.hintText);
    speakText(activity.hintText, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: 'hint',
    });
  };

  const handleGentleMistake = (msg: string) => {
    setMood('dong_vien');
    setMascotMessage(msg);
    speakText(msg, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: 'encouragement',
    });
  };

  const handleComplete = () => {
    if (completedReward) return;
    const reward = onFinishActivity({
      attempts: Math.max(1, attempts),
      usedHint: hintActive,
    });
    setCompletedReward(reward);
    setMood('chuc_mung');
    const praise = activity.encouragementText || pickRandom(CELEBRATION_PHRASES);
    setMascotMessage(praise);
    playCelebrationMelody(inclusive.musicEffectsEnabled);
    speakText(praise, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      tone: 'encouragement',
      customAudioDataUrl: brand.teacherEncouragementAudioUrl,
    });
  };

  const handleReplay = () => {
    stopSpeaking();
    setRunKey((k) => k + 1);
    setAttempts(0);
    setHintActive(false);
    setCompletedReward(null);
    setMood(getDefaultSonCaMood(activity));
    setMascotMessage(activity.voiceInstruction);
    if (activity.payload.kind !== 'storybook') {
      speakText(activity.voiceInstruction, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        tone: 'instruction',
        customAudioDataUrl: activity.customAudioDataUrl,
      });
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen((v) => !v);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const renderEngine = () => {
    const commonProps = {
      hintActive,
      inclusive,
      onAttempt: () => setAttempts((a) => a + 1),
      onGentleMistake: handleGentleMistake,
      onComplete: handleComplete,
    };

    const p = activity.payload;
    switch (p.kind) {
      case 'tap_select':
        return <TapSelectGame key={runKey} payload={p} {...commonProps} />;
      case 'touch_count':
        return <TouchCountGame key={runKey} payload={p} {...commonProps} />;
      case 'match_pairs':
        return <MatchPairsGame key={runKey} payload={p} {...commonProps} />;
      case 'sort_classify':
        return <SortClassifyGame key={runKey} payload={p} {...commonProps} />;
      case 'sequence_order':
        return <SequenceOrderGame key={runKey} payload={p} {...commonProps} />;
      case 'memory_game':
        return <MemoryGame key={runKey} payload={p} {...commonProps} />;
      case 'stem_lab':
        return <StemLabGame key={runKey} payload={p} {...commonProps} />;
      case 'storybook':
        return <StorybookGame key={runKey} payload={p} {...commonProps} />;
      case 'art_studio':
        return (
          <ArtStudioGame
            key={runKey}
            payload={p}
            activityTitle={activity.title}
            inclusive={inclusive}
            onSaveArtwork={onSaveArtwork}
            onComplete={handleComplete}
          />
        );
      case 'robot_grid':
        return <RobotGridGame key={runKey} payload={p} {...commonProps} />;
      case 'maze_path':
        return <MazeGame key={runKey} payload={p} {...commonProps} />;
      case 'hotspot_explore':
        return <HotspotExploreGame key={runKey} payload={p} {...commonProps} />;
    }
  };

  return (
    <div
      className={`${
        isFullscreen
          ? 'fixed inset-0 z-40 overflow-y-auto bg-[#FFF5E1] p-4 sm:p-6'
          : 'max-w-5xl mx-auto px-4 sm:px-6 py-5'
      }`}
    >
      {/* Clean Child-Safe Activity Top Bar (Large Tactile 3D Touch Targets) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#21635B] font-bold text-sm cursor-pointer whitespace-nowrap"
            aria-label="Về trang chủ"
          >
            <Home className="w-4 h-4 text-[#328A80]" />
            Trang chủ
          </button>
          <button
            type="button"
            onClick={onBack}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#334155] font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Trở về
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSpeakInstruction}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#EAF7F5] text-[#21635B] font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-[#328A80]" />
            Nghe lại
          </button>
          <button
            type="button"
            onClick={handleRequestHint}
            className="toy-btn-warm min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#6E450A] font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            Trợ giúp
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#334155] font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Chơi lại
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="toy-btn-soft w-11 h-11 rounded-2xl text-[#334155] flex items-center justify-center cursor-pointer"
            aria-label={inclusive.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={inclusive.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {inclusive.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#328A80]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#94A3B8]" />
            )}
          </button>
          {presentationMode && (
            <button
              type="button"
              onClick={() => window.print()}
              className="toy-btn-soft w-11 h-11 rounded-2xl text-[#21635B] flex items-center justify-center cursor-pointer no-print"
              aria-label="In phiếu học liệu"
              title="In phiếu trải nghiệm có thương hiệu"
            >
              <Printer className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="toy-btn-soft w-11 h-11 rounded-2xl text-[#334155] flex items-center justify-center cursor-pointer no-print"
            aria-label="Chế độ trình chiếu cả lớp"
            title="Chế độ trình chiếu Cô và bé cùng khám phá"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Printable Material Header (Shown cleanly when printing activity/worksheet) */}
      <div className="hidden print:flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#CBD5E1] text-xs font-bold text-[#21635B]">
        <span>{brand.appName} – {brand.appVietnameseTitle}</span>
        <span>{getMaterialAttribution(activity, brand)} · {brand.schoolName}</span>
      </div>

      {/* Activity Context Header */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#64748B]">
          <span>{world.name}</span>
          <span aria-hidden="true">·</span>
          <span>{activity.topic}</span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[activity.difficulty]}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#21635B] mt-1">
          {activity.title}
        </h1>
      </div>

      {/* Chim Sơn Ca Companion Bar */}
      <div className="mb-4 space-y-2.5">
        <SonCaMascot
          mood={mood}
          message={mascotMessage}
          onSpeak={handleSpeakInstruction}
          size="sm"
          reduceMotion={inclusive.reduceMotion}
          customMascotDataUrl={brand.customMascotDataUrl}
        />

        {!showTeacherCompanion && !completedReward && (
          <div className="flex justify-end no-print">
            <button
              type="button"
              onClick={() => setShowTeacherGuide(true)}
              className="text-xs font-bold text-[#256F67] hover:text-[#1B534D] underline underline-offset-4 cursor-pointer"
            >
              Xem lời hướng dẫn từ {brand.authorTitleName}
            </button>
          </div>
        )}
      </div>

      {/* Gentle Teacher Companion during Storytelling, STEM Labs & Guided Instructions */}
      {showTeacherCompanion && !completedReward && (
        <div className="mb-4">
          <TeacherCompanion
            brand={brand}
            size="sm"
            contextLabel={
              activity.payload.kind === 'storybook'
                ? 'Cô Nhung cùng bé nghe chuyện'
                : activity.payload.kind === 'stem_lab'
                ? 'Cô Nhung đồng hành khám phá khoa học'
                : 'Lời hướng dẫn dịu dàng từ Cô Nhung'
            }
            message={
              activity.payload.kind === 'storybook'
                ? 'Bé hãy lắng nghe thật dịu dàng từng trang truyện rồi chia sẻ điều bé thích nhất với cô nhé!'
                : activity.payload.kind === 'stem_lab'
                ? 'Bé hãy mạnh dạn quan sát, dự đoán và thử nghiệm từng bước thật vui nhé!'
                : activity.voiceInstruction
            }
            onSpeak={() =>
              speakText(
                activity.payload.kind === 'storybook'
                  ? 'Bé hãy lắng nghe thật dịu dàng từng trang truyện rồi chia sẻ điều bé thích nhất với cô nhé!'
                  : activity.payload.kind === 'stem_lab'
                  ? 'Bé hãy mạnh dạn quan sát, dự đoán và thử nghiệm từng bước thật vui nhé!'
                  : activity.voiceInstruction,
                {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  tone: activity.payload.kind === 'storybook' ? 'story' : 'instruction',
                  customAudioDataUrl:
                    activity.customAudioDataUrl ?? brand.teacherInstructionAudioUrl,
                }
              )
            }
          />
        </div>
      )}

      {/* Interactive Activity Stage OR Gentle Celebration Overlay */}
      {completedReward ? (
        <div className="toy-surface bg-gradient-to-b from-[#EAF7F5] to-[#FFF5E1] border-[3px] border-[#328A80]/40 rounded-[32px] p-6 sm:p-8 text-center space-y-5 animate-bloom">
          <div className="text-6xl sm:text-7xl animate-float-slow">
            {GARDEN_REWARD_META[completedReward].emoji}
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#21635B]">
              {activity.encouragementText || 'Tuyệt vời! Bé đã hoàn thành hoạt động rồi!'}
            </h2>
            <p className="text-base font-bold text-[#334155] mt-2">
              {GARDEN_REWARD_META[completedReward].praise}
            </p>
          </div>

          <div className="bg-white/95 border border-[#328A80]/25 rounded-2xl p-4 max-w-xl mx-auto text-left">
            <div className="flex items-center gap-2 text-xs font-bold text-[#328A80] mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Gợi ý trải nghiệm thực tế cùng cô hoặc ba mẹ (ngoài màn hình)</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#334155]">
              {activity.offlineExtension}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleReplay}
              className="toy-btn-soft min-h-[52px] inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-[#334155] font-display font-bold cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              Chơi lại lần nữa
            </button>
            {hasNextActivity && onNextActivity ? (
              <button
                type="button"
                onClick={onNextActivity}
                className="toy-btn-primary min-h-[52px] inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-display font-bold text-lg cursor-pointer"
              >
                Hoạt động tiếp theo
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="toy-btn-primary min-h-[52px] inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-display font-bold text-lg cursor-pointer"
              >
                Khám phá hoạt động khác
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="toy-surface rounded-[30px] p-4 sm:p-6">
          {renderEngine()}
        </div>
      )}

      {/* Subtle, Non-Intrusive Brand Attribution Footer (Never overlaps questions or touch targets) */}
      <div className="mt-4 flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold text-[#64748B]/90">
        <SonCaLogo size="xs" customLogoDataUrl={brand.customLogoDataUrl} className="w-5 h-5" />
        <span>{getMaterialAttribution(activity, brand)}</span>
      </div>
    </div>
  );
};
