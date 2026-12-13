import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Heart,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  ActivityItem,
  AgeGroup,
  ChildProfile,
  TeacherObservation,
  WorldId,
} from '../../types/app';
import { OFFLINE_TEACHER_TEMPLATES, WORLDS, getWorldMeta } from '../../data';
import { AGE_LABELS, DOMAIN_LABELS } from '../../utils/storage';
import {
  ensureVoiceClipCached,
  prepareVoiceBatch,
  speakText,
  type SpeechTone,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

type AiTaskType = 'game' | 'stem' | 'offline' | 'story' | 'observation_summary';

interface DraftGameResult {
  kind: 'game';
  title: string;
  educationalGoal: string;
  voiceInstruction: string;
  questionPrompt: string;
  visualCueEmoji: string;
  options: { label: string; emoji: string; isCorrect: boolean }[];
  hintText: string;
  encouragementText: string;
  offlineExtension: string;
  sourceLabel: string;
}

interface DraftStoryResult {
  kind: 'story';
  title: string;
  educationalGoal: string;
  voiceInstruction: string;
  pages: { sceneTitle: string; emojiScene: string; narration: string; promptQuestion: string }[];
  reflectionQuestion: string;
  reflectionOptions: { label: string; emoji: string; isCorrect: boolean }[];
  encouragementText: string;
  offlineExtension: string;
  sourceLabel: string;
}

interface DraftObservationResult {
  kind: 'observation_summary';
  strengths: string;
  gentlePractice: string;
  nextActivitySuggestion: string;
  parentNote: string;
}

type DraftResult = DraftGameResult | DraftStoryResult | DraftObservationResult;

interface TeacherAiStudioProps {
  activeChild: ChildProfile;
  observations: TeacherObservation[];
  onSaveCustomActivity: (activity: ActivityItem) => void;
  onUpdateFamilyNote: (childId: string, note: string) => void;
  onPreviewActivity: (activity: ActivityItem) => void;
}

const STORY_BG_GRADIENTS = [
  'from-[#E0F2FE] via-[#FEF9C3] to-[#DCFCE7]',
  'from-[#FEF3C7] via-[#FFEDD5] to-[#FFE4E6]',
  'from-[#DCFCE7] via-[#E0F2FE] to-[#F3E8FF]',
];

export const TeacherAiStudio: React.FC<TeacherAiStudioProps> = ({
  activeChild,
  observations,
  onSaveCustomActivity,
  onUpdateFamilyNote,
  onPreviewActivity,
}) => {
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [taskType, setTaskType] = useState<AiTaskType>('game');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(activeChild.ageGroup);
  const [targetWorldId, setTargetWorldId] = useState<WorldId>(1);
  const [topic, setTopic] = useState('Quả ngọt vườn quê');
  const [educationalGoal, setEducationalGoal] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [draft, setDraft] = useState<DraftResult | null>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [voiceSavedNotice, setVoiceSavedNotice] = useState('');
  const [savingVoice, setSavingVoice] = useState(false);
  const [lastSavedActivity, setLastSavedActivity] = useState<ActivityItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then((res) => res.json())
      .then((data: { available?: boolean }) => {
        if (active) setAiAvailable(Boolean(data.available));
      })
      .catch(() => {
        if (active) setAiAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTaskTypeChange = (nextType: AiTaskType) => {
    setTaskType(nextType);
    setErrorMsg('');
    setSavedNotice('');
    if (nextType === 'story') setTargetWorldId(6);
    else if (nextType === 'stem') setTargetWorldId(4);
    else if (nextType === 'game') setTargetWorldId(1);
    else if (nextType === 'observation_summary') {
      const childObs = observations.filter((o) => o.childId === activeChild.id);
      const recentRecs = activeChild.records
        .slice(-4)
        .map((r) => `${r.activityTitle} (${DOMAIN_LABELS[r.domain]})`)
        .join('; ');
      const obsText = childObs
        .slice(-3)
        .map((o) => o.note)
        .join(' ');
      setExtraNotes(
        [
          recentRecs ? `Hoạt động bé vừa tham gia: ${recentRecs}.` : '',
          obsText ? `Ghi nhận thực tế của cô: ${obsText}` : '',
        ]
          .filter(Boolean)
          .join(' ') || `Bé ${activeChild.name} hào hứng khi nghe truyện và đếm đồ vật cùng bạn.`
      );
    }
  };

  const handleGenerateWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSavedNotice('');
    setLastSavedActivity(null);

    try {
      const res = await fetch('/api/ai/teacher-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType,
          ageGroup,
          topic: topic.trim() || 'Thế giới quanh bé',
          educationalGoal: educationalGoal.trim(),
          extraNotes: extraNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            'Chưa thể kết nối trợ lý AI lúc này. Cô có thể chọn mẫu sư phạm có sẵn bên dưới để sử dụng ngay nhé!'
        );
        return;
      }

      if (data.taskType === 'story' && data.result) {
        setDraft({
          kind: 'story',
          title: data.result.title || `Câu chuyện về ${topic}`,
          educationalGoal: data.result.educationalGoal || 'Phát triển ngôn ngữ và cảm xúc tích cực',
          voiceInstruction: data.result.voiceInstruction || 'Bé hãy lắng nghe câu chuyện thật vui cùng Sơn Ca nhé!',
          pages: Array.isArray(data.result.pages) ? data.result.pages : [],
          reflectionQuestion: data.result.reflectionQuestion || 'Bé thấy nhân vật trong truyện thật đáng yêu ở điểm nào?',
          reflectionOptions: Array.isArray(data.result.reflectionOptions)
            ? data.result.reflectionOptions
            : [],
          encouragementText: data.result.encouragementText || 'Tuyệt vời! Bé lắng nghe câu chuyện thật chăm chú!',
          offlineExtension: data.result.offlineExtension || 'Cô cùng các bé đóng vai kể lại câu chuyện bằng rối tay.',
          sourceLabel: 'Gợi ý từ Trợ lý AI (cô có thể chỉnh sửa tự do)',
        });
      } else if (data.taskType === 'observation_summary' && data.result) {
        setDraft({
          kind: 'observation_summary',
          strengths: data.result.strengths || '',
          gentlePractice: data.result.gentlePractice || '',
          nextActivitySuggestion: data.result.nextActivitySuggestion || '',
          parentNote: data.result.parentNote || '',
        });
      } else if (data.result) {
        setDraft({
          kind: 'game',
          title: data.result.title || `Khám phá: ${topic}`,
          educationalGoal: data.result.educationalGoal || 'Phát triển khả năng quan sát và tư duy trực quan',
          voiceInstruction: data.result.voiceInstruction || 'Bé hãy quan sát thật kỹ và chạm vào hình phù hợp nhé!',
          questionPrompt: data.result.questionPrompt || `Bé hãy tìm hình phù hợp với chủ đề ${topic} nhé!`,
          visualCueEmoji: data.result.visualCueEmoji || '🌟',
          options: Array.isArray(data.result.options) ? data.result.options : [],
          hintText: data.result.hintText || 'Bé quan sát thật kỹ từng hình ảnh cùng Sơn Ca nhé!',
          encouragementText: data.result.encouragementText || 'Tuyệt vời! Bé đã tìm ra rồi!',
          offlineExtension: data.result.offlineExtension || 'Cô cùng bé quan sát đồ vật thật xung quanh lớp học.',
          sourceLabel: 'Gợi ý từ Trợ lý AI (cô có thể chỉnh sửa tự do)',
        });
      }
    } catch {
      setErrorMsg(
        'Kết nối tạm thời bị gián đoạn. Cô vẫn có thể dùng Kho mẫu sư phạm có sẵn bên dưới mà không cần mạng!'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadOfflineTemplate = (tplId: string) => {
    const tpl = OFFLINE_TEACHER_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setAgeGroup(tpl.ageGroup);
    setTopic(tpl.topic);
    setTargetWorldId(tpl.category === 'stem' ? 4 : tpl.category === 'story' ? 6 : 1);
    setErrorMsg('');
    setSavedNotice('');
    setLastSavedActivity(null);
    setDraft({
      kind: 'game',
      title: tpl.label.replace(/^Mẫu [^:]+:\s*/, ''),
      educationalGoal: tpl.educationalGoal,
      voiceInstruction: tpl.voiceInstruction,
      questionPrompt: tpl.questionPrompt,
      visualCueEmoji: tpl.visualCueEmoji,
      options: tpl.options.map((o) => ({ ...o })),
      hintText: tpl.hintText,
      encouragementText: tpl.encouragementText,
      offlineExtension: tpl.offlineExtension,
      sourceLabel: 'Mẫu sư phạm có sẵn (hoạt động ngoại tuyến)',
    });
  };

  const buildActivityFromDraft = (currentDraft: DraftGameResult | DraftStoryResult): ActivityItem => {
    const worldMeta = getWorldMeta(targetWorldId);
    const id = `custom-ai-${Date.now()}`;
    const difficulty = ageGroup === '3-4' ? 'lam_quen' : ageGroup === '4-5' ? 'kham_pha' : 'thu_suc';

    if (currentDraft.kind === 'story') {
      return {
        id,
        title: currentDraft.title.trim() || 'Câu chuyện của cô',
        worldId: targetWorldId,
        ageGroups: [ageGroup],
        topic: topic.trim() || 'Truyện của cô',
        domain: worldMeta.domain,
        educationalGoal: currentDraft.educationalGoal,
        difficulty,
        interactionType: 'storybook',
        voiceInstruction: currentDraft.voiceInstruction,
        hintText: 'Bé nhớ lại nội dung vừa nghe cùng Sơn Ca nhé!',
        encouragementText: currentDraft.encouragementText,
        offlineExtension: currentDraft.offlineExtension,
        isCustom: true,
        authorName: authorName.trim() || undefined,
        payload: {
          kind: 'storybook',
          storyTitle: currentDraft.title.trim() || 'Câu chuyện của cô',
          pages: currentDraft.pages.map((p, idx) => ({
            sceneTitle: p.sceneTitle || `Trang ${idx + 1}`,
            emojiScene: p.emojiScene || '🌈',
            bgGradient: STORY_BG_GRADIENTS[idx % STORY_BG_GRADIENTS.length],
            narration: p.narration,
            interactiveCue: p.promptQuestion,
          })),
          reflectionQuestion: currentDraft.reflectionQuestion,
          reflectionOptions: currentDraft.reflectionOptions.map((o, i) => ({
            id: `opt-${i}`,
            label: o.label,
            emoji: o.emoji || '⭐',
            isCorrect: Boolean(o.isCorrect),
          })),
        },
      };
    }

    // Ensure at least one correct option
    const safeOptions = currentDraft.options.map((o, i) => ({
      id: `opt-${i}`,
      label: o.label,
      emoji: o.emoji || '✨',
      isCorrect: Boolean(o.isCorrect),
    }));
    if (safeOptions.length > 0 && !safeOptions.some((o) => o.isCorrect)) {
      safeOptions[0].isCorrect = true;
    }

    return {
      id,
      title: currentDraft.title.trim() || 'Hoạt động của cô',
      worldId: targetWorldId,
      ageGroups: [ageGroup],
      topic: topic.trim() || 'Học liệu của cô',
      domain: worldMeta.domain,
      educationalGoal: currentDraft.educationalGoal,
      difficulty,
      interactionType: 'tap_select',
      voiceInstruction: currentDraft.voiceInstruction,
      hintText: currentDraft.hintText,
      encouragementText: currentDraft.encouragementText,
      offlineExtension: currentDraft.offlineExtension,
      isCustom: true,
      authorName: authorName.trim() || undefined,
      payload: {
        kind: 'tap_select',
        promptText: currentDraft.questionPrompt,
        promptEmoji: currentDraft.visualCueEmoji || '🌟',
        options: safeOptions,
      },
    };
  };

  const handleConfirmSaveActivity = () => {
    if (!draft || draft.kind === 'observation_summary') return;
    const built = buildActivityFromDraft(draft);
    onSaveCustomActivity(built);
    setLastSavedActivity(built);

    // Tự động chuẩn bị sẵn lời cô giọng nữ cho học liệu AI mới lưu
    const batch: Array<{ text: string; tone: SpeechTone }> = [
      {
        text: built.voiceInstruction,
        tone: built.payload.kind === 'storybook' ? 'story' : 'instruction',
      },
    ];
    if (built.payload.kind === 'tap_select') {
      batch.push({ text: built.payload.promptText, tone: 'question' });
    } else if (built.payload.kind === 'storybook') {
      built.payload.pages.forEach((p) => batch.push({ text: p.narration, tone: 'story' }));
      batch.push({ text: built.payload.reflectionQuestion, tone: 'question' });
    }
    prepareVoiceBatch(batch).catch(() => {});

    setSavedNotice(
      `Cô đã xác nhận và lưu "${built.title}" cùng lời cô SON CA VOICE vào Kho học liệu của cô (${getWorldMeta(built.worldId).name})!`
    );
  };

  return (
    <div className="space-y-6">
      {/* Honest AI Status Banner */}
      <div className="bg-gradient-to-r from-[#F0F9FF] via-[#FFFBEB] to-[#F0FDF4] border border-[#BAE6FD] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#0369A1] font-display font-bold text-xl">
            <Sparkles className="w-6 h-6 text-[#0284C7]" />
            <span>Cô sáng tạo cùng AI</span>
          </div>
          <p className="text-sm font-semibold text-[#475569]">
            Trợ lý AI gợi ý ý tưởng trò chơi, thí nghiệm STEM, truyện kể và nhận xét sư phạm. Cô luôn là người xem trước, chỉnh sửa và quyết định có lưu vào kho học liệu hay không.
          </p>
        </div>
        <div className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-2xl bg-white border border-[#CBD5E1] text-[#334155]">
          {aiAvailable === null
            ? 'Đang kiểm tra kết nối trợ lý AI...'
            : aiAvailable
            ? 'Trợ lý AI sẵn sàng đồng hành cùng cô'
            : 'Chưa kết nối AI trên máy chủ · Dùng mẫu có sẵn bên dưới'}
        </div>
      </div>

      {/* AI Prompt Form */}
      <form
        onSubmit={handleGenerateWithAi}
        className="bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div>
          <label className="block text-sm font-bold text-[#334155] mb-2">
            Cô muốn trợ lý AI hỗ trợ nội dung nào?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {(
              [
                { id: 'game', label: 'Trò chơi tương tác' },
                { id: 'stem', label: 'Khám phá STEM' },
                { id: 'story', label: 'Câu chuyện giáo dục' },
                { id: 'offline', label: 'Trải nghiệm thực tế' },
                { id: 'observation_summary', label: 'Gợi ý nhận xét bé' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTaskTypeChange(opt.id)}
                className={`px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  taskType === opt.id
                    ? 'bg-[#0284C7] border-[#0284C7] text-white'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:bg-[#E0F2FE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1.5">Độ tuổi của trẻ</label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-bold text-sm text-[#1E293B]"
            >
              {(['3-4', '4-5', '5-6'] as AgeGroup[]).map((age) => (
                <option key={age} value={age}>
                  {AGE_LABELS[age]}
                </option>
              ))}
            </select>
          </div>

          {taskType !== 'observation_summary' && (
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1.5">
                Thế giới sẽ lưu học liệu
              </label>
              <select
                value={targetWorldId}
                onChange={(e) => setTargetWorldId(Number(e.target.value) as WorldId)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-bold text-sm text-[#1E293B]"
              >
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.emoji} {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={taskType === 'observation_summary' ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-bold text-[#475569] mb-1.5">
              {taskType === 'observation_summary'
                ? 'Bé đang được tổng hợp quan sát'
                : 'Chủ đề hoặc đặc sản / câu chuyện địa phương'}
            </label>
            <input
              type="text"
              value={taskType === 'observation_summary' ? activeChild.name : topic}
              onChange={(e) => setTopic(e.target.value)}
              readOnly={taskType === 'observation_summary'}
              placeholder="Ví dụ: Hoa sen quê em, Đếm quả na, An toàn khi qua đường..."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-semibold text-sm text-[#1E293B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {taskType !== 'observation_summary' && (
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1.5">
                Mục đích giáo dục cô mong muốn (tùy chọn)
              </label>
              <input
                type="text"
                value={educationalGoal}
                onChange={(e) => setEducationalGoal(e.target.value)}
                placeholder="Ví dụ: Giúp bé nhận biết số lượng 5 và chia sẻ cùng bạn"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-semibold text-sm text-[#1E293B]"
              />
            </div>
          )}

          <div className={taskType === 'observation_summary' ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-bold text-[#475569] mb-1.5">
              {taskType === 'observation_summary'
                ? 'Ghi chép quan sát thực tế của cô về bé (chỉnh sửa thêm nếu muốn)'
                : 'Gợi ý thêm về bối cảnh lớp học (tùy chọn)'}
            </label>
            <textarea
              rows={2}
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder={
                taskType === 'observation_summary'
                  ? 'Nhập những điều cô quan sát thấy ở bé trong tuần này...'
                  : 'Ví dụ: Lớp mình đang học chủ đề Giao thông, các bé rất thích xe buýt'
              }
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-semibold text-sm text-[#1E293B]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 text-sm font-semibold text-[#92400E]">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs font-semibold text-[#64748B]">
            Mọi nội dung gợi ý đều ở chế độ xem trước để cô chỉnh sửa trước khi đưa vào góc khám phá của bé.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white font-display font-bold text-base shadow-sm cursor-pointer whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
            {loading ? 'Trợ lý AI đang soạn gợi ý...' : 'Tạo gợi ý cùng trợ lý AI'}
          </button>
        </div>
      </form>

      {/* Editable Preview & Explicit Teacher Confirmation */}
      {draft && draft.kind === 'observation_summary' && (
        <div className="bg-white border-2 border-[#86EFAC] rounded-3xl p-6 space-y-4 shadow-sm animate-bloom">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-xl text-[#15803D]">
              Bản nháp gợi ý nhận xét cho {activeChild.name} (cô có thể chỉnh sửa)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#F0FDF4] rounded-2xl p-4">
              <label className="block text-xs font-bold text-[#15803D] mb-1">
                Điều bé đã làm được
              </label>
              <textarea
                rows={4}
                value={draft.strengths}
                onChange={(e) => setDraft({ ...draft, strengths: e.target.value })}
                className="w-full rounded-xl border border-[#BBF7D0] bg-white p-2.5 text-sm font-semibold text-[#1E293B]"
              />
            </div>
            <div className="bg-[#FFFBEB] rounded-2xl p-4">
              <label className="block text-xs font-bold text-[#B45309] mb-1">
                Điều bé cần luyện thêm nhẹ nhàng
              </label>
              <textarea
                rows={4}
                value={draft.gentlePractice}
                onChange={(e) => setDraft({ ...draft, gentlePractice: e.target.value })}
                className="w-full rounded-xl border border-[#FDE68A] bg-white p-2.5 text-sm font-semibold text-[#1E293B]"
              />
            </div>
            <div className="bg-[#F0F9FF] rounded-2xl p-4">
              <label className="block text-xs font-bold text-[#0369A1] mb-1">
                Gợi ý hoạt động tiếp theo
              </label>
              <textarea
                rows={4}
                value={draft.nextActivitySuggestion}
                onChange={(e) => setDraft({ ...draft, nextActivitySuggestion: e.target.value })}
                className="w-full rounded-xl border border-[#BAE6FD] bg-white p-2.5 text-sm font-semibold text-[#1E293B]"
              />
            </div>
          </div>

          <div className="bg-[#FFF1F2] rounded-2xl p-4">
            <label className="block text-xs font-bold text-[#BE123C] mb-1">
              Lời nhắn yêu thương gửi gia đình của {activeChild.name}
            </label>
            <textarea
              rows={3}
              value={draft.parentNote}
              onChange={(e) => setDraft({ ...draft, parentNote: e.target.value })}
              className="w-full rounded-xl border border-[#FECDD3] bg-white p-3 text-sm font-semibold text-[#1E293B]"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {savedNotice && (
                <span className="text-sm font-bold text-[#15803D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {savedNotice}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  onUpdateFamilyNote(activeChild.id, draft.parentNote);
                  setSavedNotice(
                    `Đã cập nhật Lời nhắn yêu thương của cô trong góc Gia đình của ${activeChild.name}!`
                  );
                }}
                className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold text-sm cursor-pointer"
              >
                <Heart className="w-4 h-4" />
                Lưu vào Lời nhắn gửi gia đình
              </button>
            </div>
          </div>
        </div>
      )}

      {draft && (draft.kind === 'game' || draft.kind === 'story') && (
        <div className="bg-white border-2 border-[#86EFAC] rounded-3xl p-6 space-y-4 shadow-sm animate-bloom">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#15803D]">{draft.sourceLabel}</p>
              <h3 className="font-display font-bold text-xl text-[#1E293B]">
                Xem trước & Chỉnh sửa trước khi lưu vào kho học liệu
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">Tên hoạt động</label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-bold text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">Mục đích giáo dục</label>
              <input
                type="text"
                value={draft.educationalGoal}
                onChange={(e) => setDraft({ ...draft, educationalGoal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">
                Lời cô hướng dẫn bằng giọng nói SON CA VOICE
              </label>
              <input
                type="text"
                value={draft.voiceInstruction}
                onChange={(e) => {
                  setDraft({ ...draft, voiceInstruction: e.target.value });
                  setVoiceSavedNotice('');
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">
                Tên giáo viên thiết kế học liệu (tùy chọn)
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Để ghi nhận đúng tên cô giáo thiết kế học liệu..."
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] border border-[#FDE68A] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const nextVoice =
                    draft.kind === 'story'
                      ? `Mời bé ngồi thật ngoan và lắng nghe câu chuyện "${draft.title}" cùng cô nhé!`
                      : `Bé hãy quan sát thật kỹ và chạm vào hình phù hợp trong hoạt động "${draft.title}" nhé!`;
                  setDraft({ ...draft, voiceInstruction: nextVoice });
                  setVoiceSavedNotice('Đã cập nhật gợi ý lời cô hướng dẫn!');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] text-xs font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Thêm lời cô hướng dẫn
              </button>
              <VoiceSpeakerButton
                sourceId="ai-draft-voice-preview"
                onClick={() =>
                  speakText(draft.voiceInstruction || draft.title, {
                    enabled: true,
                    forcePlay: true,
                    rate: 0.9,
                    volume: 0.85,
                    tone: draft.kind === 'story' ? 'story' : 'instruction',
                    sourceId: 'ai-draft-voice-preview',
                    userTriggered: true,
                  })
                }
                label="Nghe thử lời cô"
                size="sm"
                variant="soft"
                showFeedbackBanner={false}
              />
              <button
                type="button"
                onClick={() =>
                  speakText(draft.voiceInstruction || draft.title, {
                    enabled: true,
                    forcePlay: true,
                    rate: 0.9,
                    volume: 0.85,
                    tone: draft.kind === 'story' ? 'story' : 'instruction',
                    sourceId: 'ai-draft-voice-preview',
                    userTriggered: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#334155] text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Cô đọc lại
              </button>
              <button
                type="button"
                disabled={savingVoice}
                onClick={async () => {
                  setSavingVoice(true);
                  const res = await ensureVoiceClipCached(draft.voiceInstruction || draft.title, {
                    lang: 'vi-VN',
                    tone: draft.kind === 'story' ? 'story' : 'instruction',
                  });
                  setSavingVoice(false);
                  setVoiceSavedNotice(
                    res === 'cached' || res === 'generated'
                      ? 'Đã lưu lời cô vào bộ nhớ sẵn sàng cho bé nghe ngay!'
                      : 'Đã lưu văn bản lời cô cùng bản nháp học liệu.'
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EAF7F5] hover:bg-[#D5F0EC] text-[#206B60] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {savingVoice ? 'Đang lưu lời cô...' : 'Lưu lời cô'}
              </button>
            </div>
            {voiceSavedNotice && (
              <p className="text-xs font-bold text-[#15803D]">{voiceSavedNotice}</p>
            )}
          </div>

          {draft.kind === 'game' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#475569] mb-1">Câu hỏi gợi mở trên màn hình</label>
                  <input
                    type="text"
                    value={draft.questionPrompt}
                    onChange={(e) => setDraft({ ...draft, questionPrompt: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#475569] mb-1">Biểu tượng minh họa</label>
                  <input
                    type="text"
                    value={draft.visualCueEmoji}
                    onChange={(e) => setDraft({ ...draft, visualCueEmoji: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] text-center text-xl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#475569]">
                  Các lựa chọn hình ảnh (chọn 1 đáp án đúng)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {draft.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border flex items-center gap-2 ${
                        opt.isCorrect ? 'bg-[#F0FDF4] border-[#86EFAC]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="draft-correct-opt"
                        checked={opt.isCorrect}
                        onChange={() =>
                          setDraft({
                            ...draft,
                            options: draft.options.map((o, i) => ({ ...o, isCorrect: i === idx })),
                          })
                        }
                        aria-label={`Chọn đáp án đúng ${idx + 1}`}
                      />
                      <input
                        type="text"
                        value={opt.emoji}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            options: draft.options.map((o, i) =>
                              i === idx ? { ...o, emoji: e.target.value } : o
                            ),
                          })
                        }
                        className="w-14 px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-center text-lg"
                      />
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            options: draft.options.map((o, i) =>
                              i === idx ? { ...o, label: e.target.value } : o
                            ),
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-semibold text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-[#475569]">Nội dung các trang truyện</label>
              {draft.pages.map((p, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#FDE68A] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={p.emojiScene}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          pages: draft.pages.map((pg, i) =>
                            i === idx ? { ...pg, emojiScene: e.target.value } : pg
                          ),
                        })
                      }
                      className="w-16 px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-center text-lg"
                    />
                    <input
                      type="text"
                      value={p.sceneTitle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          pages: draft.pages.map((pg, i) =>
                            i === idx ? { ...pg, sceneTitle: e.target.value } : pg
                          ),
                        })
                      }
                      className="flex-1 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-bold text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={p.narration}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pages: draft.pages.map((pg, i) =>
                          i === idx ? { ...pg, narration: e.target.value } : pg
                        ),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Hoạt động mở rộng ngoài màn hình cùng cô và ba mẹ
            </label>
            <input
              type="text"
              value={draft.offlineExtension}
              onChange={(e) => setDraft({ ...draft, offlineExtension: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
            />
          </div>

          {savedNotice && (
            <div className="rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] p-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#15803D] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                {savedNotice}
              </span>
              {lastSavedActivity && (
                <button
                  type="button"
                  onClick={() => onPreviewActivity(lastSavedActivity)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Chơi thử ngay
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPreviewActivity(buildActivityFromDraft(draft))}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Chơi thử bản nháp
            </button>
            <button
              type="button"
              onClick={handleConfirmSaveActivity}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-base shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              Xác nhận lưu vào học liệu của cô
            </button>
          </div>
        </div>
      )}

      {/* Clearly Separated Offline Pedagogical Templates */}
      <div className="bg-[#FFFDF7] border-2 border-[#FDE68A] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#B45309]" />
          <h3 className="font-display font-bold text-xl text-[#92400E]">
            Kho mẫu sư phạm có sẵn (không cần mạng hoặc AI)
          </h3>
        </div>
        <p className="text-sm font-semibold text-[#64748B]">
          Cô có thể chọn nhanh một mẫu chuẩn giáo dục mầm non bên dưới, chỉnh sửa theo đặc điểm lớp mình và lưu thành học liệu riêng ngay cả khi chưa kết nối AI.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OFFLINE_TEACHER_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white border border-[#FDE68A] rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-2xl mb-1">{tpl.visualCueEmoji}</div>
                <div className="font-display font-bold text-base text-[#1E293B]">{tpl.label}</div>
                <div className="text-xs font-semibold text-[#64748B] mt-1">
                  {AGE_LABELS[tpl.ageGroup]} · {tpl.educationalGoal}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleLoadOfflineTemplate(tpl.id)}
                className="w-full py-2.5 px-3 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-bold text-xs cursor-pointer"
              >
                Mở mẫu để chỉnh sửa & lưu
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
