import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  DownloadCloud,
  Heart,
  Loader2,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type { ActivityItem, BrandProfile, InclusiveSettings, WorldId } from '../../types/app';
import { WORLDS } from '../../data/worlds';
import {
  CELEBRATION_PHRASES,
  CORE_PRESCHOOL_VOICE_BANK,
  SONCA_GREETING_SPEECH,
  SONCA_RELAX_SPEECH,
  SUPPORT_PHRASES,
  clearVoiceCache,
  getVoiceCacheStats,
  prepareVoiceBatch,
  resolveActivityVoiceScript,
  speakText,
  stopSpeaking,
  type SpeechTone,
  type VoiceBatchProgress,
  type VoiceCacheStats,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface TeacherVoiceCheckPanelProps {
  brand: BrandProfile;
  allActivities: ActivityItem[];
  inclusive: InclusiveSettings;
  onUpdateInclusive: (patch: Partial<InclusiveSettings>) => void;
}

const SAMPLE_CLIPS: {
  id: string;
  label: string;
  desc: string;
  text: string;
  lang: 'vi-VN' | 'en-US';
  tone: SpeechTone;
}[] = [
  {
    id: 'check-greeting',
    label: 'Lời chào mở đầu',
    desc: 'Giọng cô ấm áp đón bé vào lớp',
    text: SONCA_GREETING_SPEECH,
    lang: 'vi-VN',
    tone: 'greeting',
  },
  {
    id: 'check-instruction',
    label: 'Lời hướng dẫn trò chơi',
    desc: 'Chậm rãi, rõ chữ, dễ hiểu từng bước',
    text: 'Bé hãy quan sát thật kỹ và chọn nhóm có ba chú thỏ nhé!',
    lang: 'vi-VN',
    tone: 'instruction',
  },
  {
    id: 'check-support',
    label: 'Lời động viên dịu dàng',
    desc: 'Vỗ về khi bé thử lại, không tạo áp lực',
    text: SUPPORT_PHRASES[0],
    lang: 'vi-VN',
    tone: 'support',
  },
  {
    id: 'check-celebration',
    label: 'Lời chúc mừng hoàn thành',
    desc: 'Vui tươi, êm dịu, không gây giật mình',
    text: CELEBRATION_PHRASES[0],
    lang: 'vi-VN',
    tone: 'encouragement',
  },
  {
    id: 'check-relax',
    label: 'Lời nhắc nghỉ mắt',
    desc: 'Êm ái, nhắc bé thư giãn và uống nước',
    text: SONCA_RELAX_SPEECH,
    lang: 'vi-VN',
    tone: 'relax',
  },
  {
    id: 'check-english',
    label: 'Tiếng Anh mầm non',
    desc: 'Giọng nữ rõ ràng cho Thế giới 9',
    text: 'Hello! Welcome to Son Ca Smart Kids! Apple, banana, rainbow!',
    lang: 'en-US',
    tone: 'greeting',
  },
];

export const TeacherVoiceCheckPanel: React.FC<TeacherVoiceCheckPanelProps> = ({
  brand,
  allActivities,
  inclusive,
  onUpdateInclusive,
}) => {
  const [serverReady, setServerReady] = useState<boolean | null>(null);
  const [cacheStats, setCacheStats] = useState<VoiceCacheStats>({ count: 0, totalBytes: 0 });
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>(1);
  const [batchProgress, setBatchProgress] = useState<VoiceBatchProgress | null>(null);
  const [batchLabel, setBatchLabel] = useState('');
  const [isPreparingBatch, setIsPreparingBatch] = useState(false);
  const [notice, setNotice] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const refreshStats = () => {
    getVoiceCacheStats()
      .then(setCacheStats)
      .catch(() => {});
  };

  useEffect(() => {
    refreshStats();
    fetch('/api/tts/status')
      .then((res) => res.json())
      .then((data: { available?: boolean }) => setServerReady(Boolean(data.available)))
      .catch(() => setServerReady(false));
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const worldAudit = useMemo(() => {
    return WORLDS.map((w) => {
      const items = allActivities.filter((a) => a.worldId === w.id);
      const missing = items.filter((a) => !resolveActivityVoiceScript(a).hasOwnPrompt);
      return {
        world: w,
        total: items.length,
        readyCount: items.length - missing.length,
        missingItems: missing,
        activities: items,
      };
    });
  }, [allActivities]);

  const totalActivitiesCount = allActivities.length;
  const totalMissingCount = worldAudit.reduce((sum, w) => sum + w.missingItems.length, 0);
  const selectedAudit =
    worldAudit.find((w) => w.world.id === selectedWorldId) ?? worldAudit[0];

  const runBatchPrepare = async (
    label: string,
    items: Array<{ text: string; lang?: 'vi-VN' | 'en-US'; tone?: SpeechTone }>
  ) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsPreparingBatch(true);
    setBatchLabel(label);
    setNotice('');

    const result = await prepareVoiceBatch(items, {
      signal: controller.signal,
      onProgress: (p) => setBatchProgress(p),
    });

    setIsPreparingBatch(false);
    refreshStats();

    if (controller.signal.aborted) {
      setNotice(`Đã tạm dừng chuẩn bị "${label}". Đã lưu sẵn ${result.cached + result.generated} lời đọc.`);
    } else if (result.failed === 0) {
      setNotice(
        `Đã chuẩn bị sẵn ${result.cached + result.generated} lời đọc cho "${label}". Bé chạm loa sẽ nghe mượt mà ngay lập tức!`
      );
    } else {
      setNotice(
        `Đã lưu sẵn ${result.cached + result.generated} / ${result.total} lời đọc cho "${label}". Cô có thể bấm thử lại khi mạng ổn định hơn nhé.`
      );
    }
  };

  const handlePrepareWorld = (worldId: WorldId) => {
    const entry = worldAudit.find((w) => w.world.id === worldId);
    if (!entry) return;
    const batchItems = entry.activities.map((act) => {
      const script = resolveActivityVoiceScript(act);
      return {
        text: script.text,
        lang: script.lang,
        tone: script.tone,
      };
    });
    runBatchPrepare(entry.world.shortName, batchItems);
  };

  const handleStopBatch = () => {
    abortRef.current?.abort();
  };

  const handleResetAudioDefaults = async () => {
    stopSpeaking();
    onUpdateInclusive({
      soundEnabled: true,
      voiceVolume: 0.8,
      speechRate: 0.9,
      musicEffectsEnabled: true,
      backgroundMusicEnabled: false,
      bgMusicVolume: 0.22,
    });
    setNotice('Đã khôi phục cài đặt âm thanh dịu nhẹ mặc định cho lớp học.');
  };

  const handleClearAudioCache = async () => {
    await clearVoiceCache();
    refreshStats();
    setNotice('Đã làm mới bộ nhớ đệm lời đọc trên máy này. Lần nghe tới sẽ tự động lưu lại mượt mà.');
  };

  const cacheSizeMb = (cacheStats.totalBytes / (1024 * 1024)).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#EBF8F6] via-[#FFFDF7] to-[#FEF7E6] border-2 border-[#BCE5DF] rounded-[28px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[#206B60] font-display font-bold text-xl sm:text-2xl">
            <Volume2 className="w-6 h-6 text-[#328A80]" />
            <span>Kiểm tra lời cô – SON CA VOICE</span>
          </div>
          <p className="text-sm font-semibold text-[#475569] max-w-2xl">
            Cô có thể nghe thử giọng nữ dịu dàng hiện tại, kiểm tra lời hướng dẫn của toàn bộ{' '}
            <strong>{totalActivitiesCount} hoạt động</strong> qua 12 thế giới và chuẩn bị sẵn lời đọc để các bé nghe mượt mà trên lớp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-white border border-[#DCEAE7] text-xs font-bold text-[#206B60] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>
              {serverReady === null
                ? 'Đang kiểm tra giọng đọc...'
                : serverReady
                ? 'Giọng nữ SON CA VOICE đang sẵn sàng'
                : 'Đang dùng bộ nhớ đệm trên máy'}
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-white border border-[#DCEAE7] text-xs font-bold text-[#0369A1]">
            Đã lưu sẵn trên máy: {cacheStats.count} lời đọc ({cacheSizeMb} MB)
          </div>
        </div>
      </div>

      {/* Section 1: Nghe thử giọng nữ cô giáo & chỉnh âm lượng */}
      <section className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1E293B] flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#E11D48]" />
              1. Nghe thử giọng đọc nữ dịu dàng hiện tại
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
              Giữ nguyên trọn vẹn giọng nữ tiếng Việt ấm áp, truyền cảm dành riêng cho trẻ 3–6 tuổi của {brand.schoolName}.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAudioDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-bold text-[#334155] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Khôi phục âm thanh mặc định
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SAMPLE_CLIPS.map((clip) => (
            <div
              key={clip.id}
              className="rounded-2xl bg-[#FFFDF8] border border-[#E8E2D5] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <p className="font-display font-bold text-sm text-[#1E293B]">{clip.label}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5">{clip.desc}</p>
              </div>
              <div>
                <VoiceSpeakerButton
                  sourceId={clip.id}
                  onClick={() =>
                    speakText(clip.text, {
                      enabled: true,
                      forcePlay: true,
                      rate: inclusive.speechRate,
                      volume: inclusive.voiceVolume,
                      lang: clip.lang,
                      tone: clip.tone,
                      sourceId: clip.id,
                      userTriggered: true,
                    })
                  }
                  label="Nghe thử lời cô"
                  size="sm"
                  variant="soft"
                  reduceMotion={inclusive.reduceMotion}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Gentle Volume & Pace Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5F9]">
          <div className="bg-[#F8FAFC] rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#334155]">
              <span>Âm lượng lời cô</span>
              <span>{Math.round(inclusive.voiceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={1}
              step={0.05}
              value={inclusive.voiceVolume}
              onChange={(e) => onUpdateInclusive({ voiceVolume: Number(e.target.value) })}
              className="w-full accent-[#328A80]"
            />
          </div>

          <div className="bg-[#F8FAFC] rounded-2xl p-4 space-y-2">
            <span className="block text-xs font-bold text-[#334155]">Nhịp đọc phù hợp độ tuổi lớp</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { rate: 0.82, label: 'Chậm hơn (3–4 tuổi)' },
                  { rate: 0.9, label: 'Dịu dàng vừa phải' },
                  { rate: 0.98, label: 'Nhanh nhẹ (5–6 tuổi)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => onUpdateInclusive({ speechRate: opt.rate })}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    Math.abs(inclusive.speechRate - opt.rate) < 0.03
                      ? 'bg-[#328A80] border-[#328A80] text-white'
                      : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#EAF7F5]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Chuẩn bị sẵn kho lời đọc cơ bản & kiểm tra 12 thế giới */}
      <section className="bg-white rounded-[28px] border border-[#DCEAE7] p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1E293B] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D97706]" />
              2. Kiểm tra lời đọc trên toàn bộ 12 thế giới học tập
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
              {totalMissingCount === 0
                ? `Tất cả ${totalActivitiesCount} hoạt động đều đã có lời cô hướng dẫn rõ ràng!`
                : `Phát hiện ${totalMissingCount} hoạt động chưa có lời hướng dẫn riêng (đã tự động dùng tên hoạt động để đọc).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPreparingBatch ? (
              <button
                type="button"
                onClick={handleStopBatch}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#BE123C] text-xs font-bold cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Tạm dừng chuẩn bị
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  runBatchPrepare('Kho lời đọc cơ bản (chào hỏi, chữ cái, chữ số)', CORE_PRESCHOOL_VOICE_BANK)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#328A80] hover:bg-[#256F67] text-white text-xs sm:text-sm font-display font-bold cursor-pointer shadow-xs"
              >
                <DownloadCloud className="w-4 h-4" />
                Chuẩn bị sẵn kho lời đọc cơ bản ({CORE_PRESCHOOL_VOICE_BANK.length} câu)
              </button>
            )}

            {cacheStats.count > 0 && !isPreparingBatch && (
              <button
                type="button"
                onClick={handleClearAudioCache}
                className="px-3.5 py-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-bold text-[#475569] cursor-pointer"
              >
                Làm mới bộ nhớ lời đọc
              </button>
            )}
          </div>
        </div>

        {/* Live Progress Bar when preparing */}
        {isPreparingBatch && batchProgress && (
          <div className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0369A1]">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang chuẩn bị sẵn lời cô cho: {batchLabel}
              </span>
              <span className="tabular-nums">
                {batchProgress.completed} / {batchProgress.total}
              </span>
            </div>
            <div className="h-2.5 w-full bg-white rounded-full overflow-hidden border border-[#BAE6FD]">
              <div
                className="h-full bg-[#0284C7] transition-all duration-300"
                style={{
                  width: `${
                    batchProgress.total > 0
                      ? Math.round((batchProgress.completed / batchProgress.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {notice && (
          <div className="rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] p-3.5 text-sm font-bold text-[#15803D] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* 12 Worlds Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {worldAudit.map((entry) => {
            const isSelected = entry.world.id === selectedWorldId;
            return (
              <div
                key={entry.world.id}
                onClick={() => setSelectedWorldId(entry.world.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedWorldId(entry.world.id);
                }}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-[#EAF7F5] border-[#328A80]'
                    : 'bg-[#FFFDF9] border-[#E8E2D5] hover:border-[#7DD3FC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-display font-bold text-[#1E293B]">
                      {entry.world.emoji} {entry.world.shortName}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] mt-0.5">
                      {entry.readyCount} / {entry.total} hoạt động có lời cô
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold">
                    {entry.missingItems.length === 0 ? 'Đủ lời đọc' : `Cần bổ sung ${entry.missingItems.length}`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-bold text-[#206B60]">
                    {isSelected ? 'Đang xem danh sách bên dưới' : 'Chạm để nghe thử từng bài'}
                  </span>
                  <button
                    type="button"
                    disabled={isPreparingBatch}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrepareWorld(entry.world.id);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-white border border-[#328A80]/30 hover:bg-[#328A80] hover:text-white text-[#206B60] text-[11px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Chuẩn bị sẵn
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected World Activity Voice Preview List */}
        {selectedAudit && (
          <div className="pt-3 border-t border-[#F1F5F9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display font-bold text-base text-[#206B60]">
                {selectedAudit.world.emoji} Nghe thử từng hoạt động trong {selectedAudit.world.name} (
                {selectedAudit.total} hoạt động)
              </h4>
            </div>
            <div className="max-h-[340px] overflow-y-auto pr-1 space-y-2">
              {selectedAudit.activities.map((act) => {
                const script = resolveActivityVoiceScript(act);
                return (
                  <div
                    key={act.id}
                    className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#1E293B] truncate">
                        {act.title}
                      </p>
                      <p className="text-xs font-semibold text-[#475569] line-clamp-2 mt-0.5">
                        “{script.text}”
                      </p>
                    </div>
                    <div className="shrink-0">
                      <VoiceSpeakerButton
                        sourceId={`audit-${act.id}`}
                        onClick={() =>
                          speakText(script.text, {
                            enabled: true,
                            forcePlay: true,
                            rate: inclusive.speechRate,
                            volume: inclusive.voiceVolume,
                            lang: script.lang,
                            tone: script.tone,
                            customAudioDataUrl: act.customAudioDataUrl,
                            sourceId: `audit-${act.id}`,
                            userTriggered: true,
                          })
                        }
                        label="Nghe thử lời cô"
                        size="sm"
                        variant="soft"
                        reduceMotion={inclusive.reduceMotion}
                        showFeedbackBanner={false}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
