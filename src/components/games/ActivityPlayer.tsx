import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActivityItem,
  ActivitySessionEvent,
  BrandProfile,
  GardenRewardKind,
  InclusiveSettings,
  SonCaMood,
} from '../../types/app';
import { getMaterialAttribution } from '../../config/brand';
import { GARDEN_REWARD_META } from '../../utils/storage';
import {
  CELEBRATION_PHRASES,
  pickRandom,
  playCelebrationMelody,
  speakText,
  stopSpeaking,
} from '../../utils/audio';
import { SonCaMascot } from '../SonCaMascot';
import { BrandFooter } from '../BrandFooter';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';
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
  guestMode?: boolean;
  teacherAssignmentNote?: string;
  onToggleSound: () => void;
  onOpenAudioSettings?: () => void;
  onBack: (summary?: {
    completed: boolean;
    attempts: number;
    hintsUsed: number;
    durationSec: number;
    events: ActivitySessionEvent[];
  }) => void;
  onGoHome: () => void;
  onNextActivity?: () => void;
  hasNextActivity?: boolean;
  onSaveArtwork?: (title: string, dataUrl: string) => void;
  onFinishActivity: (stats: {
    attempts: number;
    usedHint: boolean;
    hintsUsed: number;
    durationSec: number;
    events: ActivitySessionEvent[];
  }) => GardenRewardKind;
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

function getActivityIntroTone(activity: ActivityItem) {
  if (activity.payload.kind === 'stem_lab' || activity.worldId === 4) return 'stem' as const;
  if (activity.payload.kind === 'storybook' || activity.worldId === 6) return 'story' as const;
  if (activity.worldId === 2 || activity.worldId === 1) return 'literacy' as const;
  return 'instruction' as const;
}

export const ActivityPlayer: React.FC<ActivityPlayerProps> = ({
  activity,
  brand,
  inclusive,
  presentationMode = false,
  guestMode = false,
  teacherAssignmentNote,
  onToggleSound,
  onOpenAudioSettings,
  onBack,
  onNextActivity,
  hasNextActivity,
  onSaveArtwork,
  onFinishActivity,
}) => {
  const [runKey, setRunKey] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintActive, setHintActive] = useState(false);
  const [mood, setMood] = useState<SonCaMood>(() => getDefaultSonCaMood(activity));
  const [mascotMessage, setMascotMessage] = useState(
    teacherAssignmentNote || activity.voiceInstruction
  );
  const [completedReward, setCompletedReward] = useState<GardenRewardKind | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(presentationMode);

  const startedAtRef = useRef<number>(Date.now());
  const eventsRef = useRef<ActivitySessionEvent[]>([]);
  const inclusiveRef = useRef(inclusive);
  inclusiveRef.current = inclusive;

  const pushEvent = (type: ActivitySessionEvent['type'], detail: string) => {
    eventsRef.current = [
      ...eventsRef.current.slice(-55),
      { type, at: new Date().toISOString(), detail },
    ];
  };

  useEffect(() => {
    setRunKey((k) => k + 1);
    setAttempts(0);
    setHintsUsed(0);
    setHintActive(false);
    setCompletedReward(null);
    setMood(getDefaultSonCaMood(activity));
    const introText = teacherAssignmentNote || activity.voiceInstruction;
    setMascotMessage(introText);
    startedAtRef.current = Date.now();
    eventsRef.current = [
      {
        type: 'start',
        at: new Date().toISOString(),
        detail: `Bé bắt đầu hoạt động "${activity.title}"`,
      },
    ];

    if (activity.payload.kind !== 'storybook') {
      speakText(activity.voiceInstruction || activity.title, {
        enabled: inclusiveRef.current.soundEnabled,
        rate: inclusiveRef.current.speechRate,
        volume: inclusiveRef.current.voiceVolume,
        tone: getActivityIntroTone(activity),
        customAudioDataUrl: activity.customAudioDataUrl,
        sourceId: 'activity-instruction',
        userTriggered: false,
      });
    } else {
      stopSpeaking();
    }

    return () => stopSpeaking();
  }, [activity, teacherAssignmentNote]);

  useEffect(() => {
    if (!inclusive.soundEnabled) {
      stopSpeaking();
    }
  }, [inclusive.soundEnabled]);

  const getElapsedSec = () => Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

  const handleSpeakInstruction = () => {
    setMood(completedReward ? 'chuc_mung' : getDefaultSonCaMood(activity));
    const spoken = (mascotMessage || activity.voiceInstruction || activity.title).trim();
    speakText(spoken, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: completedReward
        ? 'encouragement'
        : hintActive
        ? 'hint'
        : getActivityIntroTone(activity),
      customAudioDataUrl:
        spoken === activity.voiceInstruction ? activity.customAudioDataUrl : undefined,
      sourceId: 'activity-instruction',
      userTriggered: true,
    });
  };

  const handleRequestHint = () => {
    setHintActive(true);
    setHintsUsed((h) => h + 1);
    pushEvent('hint', 'Bé xem gợi ý dịu dàng từ bạn Sơn Ca');
    setMood('quan_sat');
    const hintSpeech = activity.hintText || activity.voiceInstruction;
    setMascotMessage(hintSpeech);
    speakText(hintSpeech, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'hint',
      sourceId: 'activity-instruction',
      userTriggered: true,
    });
  };

  const handleGentleMistake = (msg: string) => {
    pushEvent('attempt', 'Bé thử một lựa chọn và nhận lời động viên');
    setMood('dong_vien');
    setMascotMessage(msg);
    speakText(msg, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'support',
      sourceId: 'activity-instruction',
      userTriggered: false,
    });
  };

  const handleAttempt = () => {
    setAttempts((a) => {
      const next = a + 1;
      pushEvent('attempt', `Lần tương tác thứ ${next}`);
      return next;
    });
  };

  const handleComplete = () => {
    if (completedReward) return;
    const durationSec = getElapsedSec();
    const totalAttempts = Math.max(1, attempts);
    pushEvent('complete', `Bé hoàn thành hoạt động sau ${totalAttempts} lần thử (${durationSec} giây)`);
    const reward = onFinishActivity({
      attempts: totalAttempts,
      usedHint: hintActive || hintsUsed > 0,
      hintsUsed,
      durationSec,
      events: [...eventsRef.current],
    });
    setCompletedReward(reward);
    setMood('chuc_mung');
    const praise = activity.encouragementText || pickRandom(CELEBRATION_PHRASES);
    setMascotMessage(praise);
    playCelebrationMelody(inclusive.musicEffectsEnabled);
    speakText(praise, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'encouragement',
      customAudioDataUrl: brand.teacherEncouragementAudioUrl,
      sourceId: 'activity-instruction',
      userTriggered: false,
    });
  };

  const handleReplay = () => {
    stopSpeaking();
    setRunKey((k) => k + 1);
    setAttempts(0);
    setHintsUsed(0);
    setHintActive(false);
    setCompletedReward(null);
    setMood(getDefaultSonCaMood(activity));
    setMascotMessage(activity.voiceInstruction);
    startedAtRef.current = Date.now();
    pushEvent('resume', 'Bé bấm thử lại hoạt động');
    if (activity.payload.kind !== 'storybook') {
      speakText(activity.voiceInstruction || activity.title, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        tone: getActivityIntroTone(activity),
        customAudioDataUrl: activity.customAudioDataUrl,
        sourceId: 'activity-instruction',
        userTriggered: true,
      });
    }
  };

  const handleBackExit = () => {
    stopSpeaking();
    if (!completedReward) {
      pushEvent('pause', 'Bé tạm dừng hoạt động để quay lại');
    }
    onBack({
      completed: Boolean(completedReward),
      attempts,
      hintsUsed,
      durationSec: getElapsedSec(),
      events: [...eventsRef.current],
    });
  };

  const handleSaveArtworkWrapped = (title: string, dataUrl: string) => {
    pushEvent('artwork_saved', `Bé lưu tác phẩm "${title}"`);
    onSaveArtwork?.(title, dataUrl);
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
      onAttempt: handleAttempt,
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
            onSaveArtwork={handleSaveArtworkWrapped}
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
      className={`min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#F0F9FF] via-[#FFFDF8] to-[#FFF6E5] ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto' : ''
      }`}
    >
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 pb-6 flex-1 flex flex-col gap-4">
        {/* Focused Gameplay Action Bar: Trở về · Nghe lại · Gợi ý · Thử lại · Sound */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 no-print">
          <button
            type="button"
            onClick={handleBackExit}
            className="toy-btn-soft min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-[#1E293B] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Trở về
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <VoiceSpeakerButton
              sourceId="activity-instruction"
              onClick={handleSpeakInstruction}
              label="Nghe lại"
              speakingLabel="Đang đọc..."
              preparingLabel="Đang chuẩn bị..."
              size="sm"
              variant="sky"
              reduceMotion={inclusive.reduceMotion}
              showPauseWhileSpeaking
              showFeedbackBanner={false}
              className="min-h-[46px] !rounded-2xl font-display"
            />
            <button
              type="button"
              onClick={handleRequestHint}
              className="toy-btn-warm min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#6E450A] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4" />
              Gợi ý
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="toy-btn-soft min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-[#334155] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Thử lại
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="toy-btn-soft w-11 h-11 rounded-2xl text-[#334155] flex items-center justify-center cursor-pointer"
              aria-label={inclusive.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {inclusive.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#328A80]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[#94A3B8]" />
              )}
            </button>
            {onOpenAudioSettings && (
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="toy-btn-soft w-11 h-11 rounded-2xl text-[#206B60] flex items-center justify-center cursor-pointer"
                aria-label="Mở cài đặt Âm thanh cùng bé"
                title="Âm thanh cùng bé – SON CA VOICE"
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            )}
            {presentationMode && (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="toy-btn-soft w-11 h-11 rounded-2xl text-[#21635B] flex items-center justify-center cursor-pointer"
                  aria-label="In phiếu học liệu"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="toy-btn-soft w-11 h-11 rounded-2xl text-[#334155] flex items-center justify-center cursor-pointer"
                  aria-label="Toàn màn hình"
                >
                  {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Printable Material Header */}
        <div className="hidden print:flex items-center justify-between gap-3 pb-3 border-b border-[#CBD5E1] text-xs font-bold text-[#21635B]">
          <span>{brand.appName} – {brand.appVietnameseTitle}</span>
          <span>{getMaterialAttribution(activity, brand)} · {brand.schoolName}</span>
        </div>

        {/* Focused Activity Title */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-[#21635B]">
            {activity.title}
          </h1>
          {presentationMode ? (
            <span className="px-3 py-1 rounded-xl bg-[#E6F7F5] text-[#21635B] text-xs font-bold">
              Chế độ trình chiếu cả lớp (không lưu riêng từng bé)
            </span>
          ) : guestMode ? (
            <span className="px-3 py-1 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
              Chế độ khách (không lưu vào hồ sơ bé)
            </span>
          ) : null}
        </div>

        {/* Chim Sơn Ca Companion */}
        <SonCaMascot
          mood={mood}
          message={mascotMessage}
          onSpeak={handleSpeakInstruction}
          size="sm"
          reduceMotion={inclusive.reduceMotion}
          customMascotDataUrl={brand.customMascotDataUrl}
        />

        {/* Interactive Stage OR Gentle Completion Celebration */}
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
                {presentationMode || guestMode
                  ? 'Thật tuyệt vời! Cùng nhau vỗ tay khen ngợi nào!'
                  : GARDEN_REWARD_META[completedReward].praise}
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
                Thử lại
              </button>
              {hasNextActivity && onNextActivity ? (
                <button
                  type="button"
                  onClick={onNextActivity}
                  className="toy-btn-primary min-h-[52px] inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-display font-bold text-lg cursor-pointer"
                >
                  Tiếp tục
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleBackExit}
                  className="toy-btn-primary min-h-[52px] inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-display font-bold text-lg cursor-pointer"
                >
                  Tiếp tục khám phá
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="toy-surface rounded-[30px] p-4 sm:p-6 flex-1">
            {renderEngine()}
          </div>
        )}
      </div>

      {/* Compact Gameplay Footer: exact Section 14 format */}
      <BrandFooter brand={brand} compact />
    </div>
  );
};
