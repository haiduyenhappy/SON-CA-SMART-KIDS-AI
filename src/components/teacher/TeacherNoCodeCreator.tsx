import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, Mic, Play, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type { ActivityItem, AgeGroup, DifficultyLevel, WorldId } from '../../types/app';
import { WORLDS, getWorldMeta } from '../../data';
import { AGE_LABELS, DIFFICULTY_LABELS } from '../../utils/storage';
import {
  ensureVoiceClipCached,
  prepareVoiceBatch,
  speakText,
  type SpeechTone,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface TeacherNoCodeCreatorProps {
  customActivities: ActivityItem[];
  onSaveCustomActivity: (activity: ActivityItem) => void;
  onDeleteCustomActivity: (id: string) => void;
  onPlayActivity: (activity: ActivityItem, presentation?: boolean) => void;
}

type CreatorKind = 'game' | 'story' | 'local_encyclopedia';

export const TeacherNoCodeCreator: React.FC<TeacherNoCodeCreatorProps> = ({
  customActivities,
  onSaveCustomActivity,
  onDeleteCustomActivity,
  onPlayActivity,
}) => {
  const [creatorKind, setCreatorKind] = useState<CreatorKind>('game');
  const [title, setTitle] = useState('');
  const [worldId, setWorldId] = useState<WorldId>(1);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('4-5');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('kham_pha');
  const [topic, setTopic] = useState('Chủ đề lớp học của cô');
  const [educationalGoal, setEducationalGoal] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [voiceInstruction, setVoiceInstruction] = useState('');
  const [customAudioDataUrl, setCustomAudioDataUrl] = useState<string | undefined>(undefined);
  const [customAudioName, setCustomAudioName] = useState('');
  const [offlineExtension, setOfflineExtension] = useState(
    'Cô và các bé cùng quan sát đồ vật thật hoặc trò chuyện mở rộng tại góc hoạt động.'
  );

  // Game fields
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [promptEmoji, setPromptEmoji] = useState('🌟');
  const [options, setOptions] = useState<
    { label: string; emoji: string; imageUrl?: string; isCorrect: boolean }[]
  >([
    { label: 'Lựa chọn 1 (Đúng)', emoji: '🍎', isCorrect: true },
    { label: 'Lựa chọn 2', emoji: '🍌', isCorrect: false },
    { label: 'Lựa chọn 3', emoji: '🍇', isCorrect: false },
  ]);

  // Story fields
  const [storyPages, setStoryPages] = useState([
    { sceneTitle: 'Mở đầu câu chuyện', emojiScene: '🌳🐰', narration: '' },
    { sceneTitle: 'Điều kỳ diệu xảy ra', emojiScene: '🌈🦋', narration: '' },
    { sceneTitle: 'Kết thúc vui vẻ', emojiScene: '🌻💛', narration: '' },
  ]);
  const [reflectionQuestion, setReflectionQuestion] = useState(
    'Qua câu chuyện, bé học được điều gì thật đáng yêu?'
  );

  // Local culture encyclopedia hotspot fields
  const [hotspots, setHotspots] = useState([
    { title: 'Điểm khám phá 1', emoji: '🪷', fact: 'Hoa sen thơm ngát nở vào mùa hè trên đầm quê.' },
    { title: 'Điểm khám phá 2', emoji: '🪁', fact: 'Cánh diều bay cao trên cánh đồng gió mát.' },
    { title: 'Điểm khám phá 3', emoji: '🏮', fact: 'Đèn lồng rực rỡ trong ngày hội trăng rằm.' },
  ]);

  const [notice, setNotice] = useState('');
  const [voiceSavedNotice, setVoiceSavedNotice] = useState('');
  const [savingVoice, setSavingVoice] = useState(false);

  const getSuggestedVoiceText = () => {
    const safeTitle = title.trim() || 'hoạt động vui hôm nay';
    if (creatorKind === 'story') {
      return `Mời bé ngồi thật ngoan và cùng lắng nghe câu chuyện "${safeTitle}" cùng cô nhé!`;
    }
    if (creatorKind === 'local_encyclopedia') {
      return `Bé hãy chạm vào từng hình ảnh xinh đẹp trong bức tranh "${safeTitle}" để khám phá điều kỳ diệu nhé!`;
    }
    return questionPrompt.trim()
      ? `${questionPrompt.trim()} Bé hãy quan sát thật kỹ và chạm vào hình phù hợp nhé!`
      : `Bé hãy quan sát thật kỹ và cùng cô khám phá "${safeTitle}" nhé!`;
  };

  const getVoiceToneForCreator = (): SpeechTone =>
    creatorKind === 'story' ? 'story' : creatorKind === 'local_encyclopedia' ? 'stem' : 'instruction';

  const handleAddTeacherVoicePrompt = () => {
    const suggested = getSuggestedVoiceText();
    setVoiceInstruction(suggested);
    setVoiceSavedNotice('Đã gợi ý lời cô dịu dàng — cô có thể chỉnh sửa và bấm "Nghe thử lời cô" nhé!');
  };

  const handlePreviewTeacherVoice = (sourceId = 'creator-voice-preview') => {
    const textToSpeak = voiceInstruction.trim() || getSuggestedVoiceText();
    if (!voiceInstruction.trim()) {
      setVoiceInstruction(textToSpeak);
    }
    speakText(textToSpeak, {
      enabled: true,
      forcePlay: true,
      rate: 0.9,
      volume: 0.85,
      tone: getVoiceToneForCreator(),
      customAudioDataUrl,
      sourceId,
      userTriggered: true,
    });
  };

  const handleSaveTeacherVoiceClip = async () => {
    const textToSave = voiceInstruction.trim() || getSuggestedVoiceText();
    if (!voiceInstruction.trim()) {
      setVoiceInstruction(textToSave);
    }
    setSavingVoice(true);
    setVoiceSavedNotice('');
    const status = await ensureVoiceClipCached(textToSave, {
      lang: 'vi-VN',
      tone: getVoiceToneForCreator(),
    });
    setSavingVoice(false);
    if (status === 'cached' || status === 'generated') {
      setVoiceSavedNotice('Đã lưu lời cô vào bộ nhớ sẵn sàng! Khi bé mở hoạt động sẽ nghe mượt mà ngay.');
    } else {
      setVoiceSavedNotice('Đã giữ nội dung lời cô trong học liệu. Giọng đọc sẽ tự động phát khi có mạng hoặc giọng nữ trên máy.');
    }
  };

  const handleUploadOptionImage = (idx: number, file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_200_000) {
      setNotice('Ảnh có dung lượng hơi lớn, cô vui lòng chọn ảnh nhẹ hơn 1MB để lưu gọn trên thiết bị nhé!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, imageUrl: dataUrl } : o)));
    };
    reader.readAsDataURL(file);
  };

  const handleUploadAudio = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2_000_000) {
      setNotice('Tệp ghi âm nên nhỏ hơn 2MB để lưu mượt trên thiết bị của cô nhé!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      setCustomAudioDataUrl(dataUrl);
      setCustomAudioName(file.name);
      setNotice(`Đã đính kèm giọng đọc của cô: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const buildCustomActivity = (): ActivityItem => {
    const resolvedWorldId: WorldId =
      creatorKind === 'story' ? 6 : creatorKind === 'local_encyclopedia' ? 5 : worldId;
    const worldMeta = getWorldMeta(resolvedWorldId);
    const id = `teacher-custom-${Date.now()}`;
    const safeTitle = title.trim() || 'Hoạt động sáng tạo của cô';
    const safeVoice =
      voiceInstruction.trim() ||
      (creatorKind === 'story'
        ? `Mời bé cùng lắng nghe câu chuyện "${safeTitle}" do cô giáo chuẩn bị nhé!`
        : `Bé hãy quan sát thật kỹ và cùng khám phá "${safeTitle}" nhé!`);

    if (creatorKind === 'story') {
      return {
        id,
        title: safeTitle,
        worldId: resolvedWorldId,
        ageGroups: [ageGroup],
        topic: topic.trim() || 'Truyện của cô',
        domain: 'ngon_ngu',
        educationalGoal: educationalGoal.trim() || 'Phát triển ngôn ngữ, trí tưởng tượng và cảm xúc tích cực',
        difficulty,
        interactionType: 'storybook',
        voiceInstruction: safeVoice,
        hintText: 'Bé nhớ lại những hình ảnh đáng yêu trong truyện vừa nghe nhé!',
        encouragementText: 'Tuyệt vời! Bé lắng nghe câu chuyện của cô thật chăm chú!',
        offlineExtension: offlineExtension.trim(),
        isCustom: true,
        authorName: authorName.trim() || undefined,
        customAudioDataUrl,
        payload: {
          kind: 'storybook',
          storyTitle: safeTitle,
          pages: storyPages.map((p, idx) => ({
            sceneTitle: p.sceneTitle || `Trang ${idx + 1}`,
            emojiScene: p.emojiScene || '🌈',
            bgGradient:
              idx === 0
                ? 'from-[#E0F2FE] to-[#DCFCE7]'
                : idx === 1
                ? 'from-[#FEF9C3] to-[#FFEDD5]'
                : 'from-[#FFE4E6] to-[#F3E8FF]',
            narration: p.narration.trim() || 'Một buổi sáng nắng đẹp trong ngôi làng nhỏ của bé.',
          })),
          reflectionQuestion: reflectionQuestion.trim(),
          reflectionOptions: [
            { id: 'r1', label: 'Biết yêu thương và giúp đỡ nhau', emoji: '💛', isCorrect: true },
            { id: 'r2', label: 'Không chia sẻ cùng bạn bè', emoji: '🙈', isCorrect: false },
          ],
        },
      };
    }

    if (creatorKind === 'local_encyclopedia') {
      return {
        id,
        title: safeTitle,
        worldId: resolvedWorldId,
        ageGroups: [ageGroup],
        topic: topic.trim() || 'Văn hóa địa phương của bé',
        domain: 'kham_pha_khoa_hoc',
        educationalGoal: educationalGoal.trim() || 'Mở rộng hiểu biết về cảnh đẹp, lễ hội và đặc sản quê hương',
        difficulty,
        interactionType: 'hotspot_explore',
        voiceInstruction: safeVoice,
        hintText: 'Bé chạm vào từng điểm sáng trên bức tranh để nghe Sơn Ca giới thiệu nhé!',
        encouragementText: 'Tuyệt vời! Bé đã khám phá thêm nhiều điều hay về quê hương mình!',
        offlineExtension: offlineExtension.trim(),
        isCustom: true,
        authorName: authorName.trim() || undefined,
        customAudioDataUrl,
        payload: {
          kind: 'hotspot_explore',
          sceneTitle: safeTitle,
          sceneBackdrop: 'linear-gradient(135deg, #E0F2FE 0%, #FEF9C3 55%, #DCFCE7 100%)',
          hotspots: hotspots.map((h, idx) => ({
            id: `hs-${idx}`,
            xPercent: idx === 0 ? 24 : idx === 1 ? 52 : 78,
            yPercent: idx === 1 ? 38 : 62,
            emoji: h.emoji || '✨',
            title: h.title.trim() || `Điểm khám phá ${idx + 1}`,
            fact: h.fact.trim() || 'Một điều thật thú vị quanh bé.',
          })),
          checkQuestion: `Trong bức tranh "${safeTitle}", bé vừa khám phá điều nào sau đây?`,
          checkOptions: [
            {
              id: 'c1',
              label: hotspots[0]?.title || 'Điều kỳ diệu quê hương',
              emoji: hotspots[0]?.emoji || '🌟',
              isCorrect: true,
            },
            { id: 'c2', label: 'Tàu vũ trụ ngoài hành tinh', emoji: '🛸', isCorrect: false },
          ],
        },
      };
    }

    return {
      id,
      title: safeTitle,
      worldId: resolvedWorldId,
      ageGroups: [ageGroup],
      topic: topic.trim() || 'Trò chơi của cô',
      domain: worldMeta.domain,
      educationalGoal: educationalGoal.trim() || 'Phát triển khả năng quan sát và nhận biết trực quan',
      difficulty,
      interactionType: 'tap_select',
      voiceInstruction: safeVoice,
      hintText: 'Bé hãy quan sát thật kỹ các hình ảnh rồi chạm vào hình phù hợp nhé!',
      encouragementText: 'Tuyệt vời! Bé đã tìm ra câu trả lời rồi!',
      offlineExtension: offlineExtension.trim(),
      isCustom: true,
      authorName: authorName.trim() || undefined,
      customAudioDataUrl,
      payload: {
        kind: 'tap_select',
        promptText: questionPrompt.trim() || `Bé hãy chọn hình ảnh phù hợp với "${safeTitle}" nhé!`,
        promptEmoji: promptEmoji || '🌟',
        options: options.map((o, i) => ({
          id: `opt-${i}`,
          label: o.label.trim() || `Lựa chọn ${i + 1}`,
          emoji: o.emoji || '⭐',
          imageUrl: o.imageUrl,
          isCorrect: o.isCorrect,
        })),
      },
    };
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const act = buildCustomActivity();
    onSaveCustomActivity(act);

    // Tự động chuẩn bị sẵn lời cô cho học liệu mới lưu vào bộ nhớ đệm
    const voiceBatch: Array<{ text: string; tone: SpeechTone }> = [
      { text: act.voiceInstruction, tone: getVoiceToneForCreator() },
    ];
    if (act.payload.kind === 'tap_select') {
      voiceBatch.push({ text: act.payload.promptText, tone: 'question' });
    } else if (act.payload.kind === 'storybook') {
      act.payload.pages.forEach((p) => voiceBatch.push({ text: p.narration, tone: 'story' }));
      voiceBatch.push({ text: act.payload.reflectionQuestion, tone: 'question' });
    } else if (act.payload.kind === 'hotspot_explore') {
      act.payload.hotspots.forEach((h) => voiceBatch.push({ text: `${h.title}. ${h.fact}`, tone: 'stem' }));
    }
    prepareVoiceBatch(voiceBatch).catch(() => {});

    setNotice(`Đã lưu học liệu "${act.title}" cùng lời cô hướng dẫn vào Kho học liệu của cô! Bé có thể chơi ngay bây giờ.`);
    setTitle('');
    setQuestionPrompt('');
    setVoiceSavedNotice('');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm"
      >
        <div>
          <h2 className="font-display font-bold text-xl text-[#1E293B]">
            Cô tự sáng tạo học liệu mới (không cần biết lập trình)
          </h2>
          <p className="text-sm font-semibold text-[#64748B] mt-0.5">
            Cô có thể tải ảnh lớp học, ảnh đồ vật thật hoặc ghi âm giọng đọc của chính cô để các bé thêm gần gũi.
          </p>
        </div>

        {/* Creator Kind Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'game', label: 'Trò chơi chạm chọn hình ảnh', emoji: '🎯' },
              { id: 'story', label: 'Câu chuyện tương tác 3 trang', emoji: '📖' },
              { id: 'local_encyclopedia', label: 'Tranh Bách khoa địa phương', emoji: '🗺️' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCreatorKind(item.id)}
              className={`p-3.5 rounded-2xl border text-left font-bold text-sm flex items-center gap-2.5 cursor-pointer transition-colors ${
                creatorKind === item.id
                  ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
              }`}
            >
              <span className="text-xl">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Shared Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#475569] mb-1">Tên hoạt động *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Tìm đặc sản bánh chưng ngày Tết"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-bold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">Độ tuổi phù hợp</label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {creatorKind === 'game' && (
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">Đưa vào Thế giới</label>
              <select
                value={worldId}
                onChange={(e) => setWorldId(Number(e.target.value) as WorldId)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-bold text-sm"
              >
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.emoji} {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">Mức độ trải nghiệm</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white font-bold text-sm"
            >
              {(['lam_quen', 'kham_pha', 'thu_suc'] as DifficultyLevel[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
          <div className={creatorKind === 'game' ? '' : 'md:col-span-2'}>
            <label className="block text-xs font-bold text-[#475569] mb-1">Chủ đề nhánh</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">Mục đích giáo dục</label>
            <input
              type="text"
              value={educationalGoal}
              onChange={(e) => setEducationalGoal(e.target.value)}
              placeholder="Ví dụ: Giúp bé nhận biết đồ vật quen thuộc trong lớp học"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Lời cô hướng dẫn cho bé (tự động gắn SON CA VOICE giọng nữ dịu dàng)
            </label>
            <input
              type="text"
              value={voiceInstruction}
              onChange={(e) => {
                setVoiceInstruction(e.target.value);
                setVoiceSavedNotice('');
              }}
              placeholder="Ví dụ: Bé hãy chạm vào chiếc bánh chưng vuông nhé!"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
            />
          </div>
        </div>

        {/* Cụm nút lời cô hướng dẫn thân thiện (SON CA VOICE 2.0) */}
        <div className="rounded-2xl bg-[#FFFDF7] border border-[#FDE68A] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddTeacherVoicePrompt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Thêm lời cô hướng dẫn
            </button>
            <VoiceSpeakerButton
              sourceId="creator-voice-preview"
              onClick={() => handlePreviewTeacherVoice('creator-voice-preview')}
              label="Nghe thử lời cô"
              size="sm"
              variant="soft"
              showFeedbackBanner={false}
            />
            <button
              type="button"
              onClick={() => handlePreviewTeacherVoice('creator-voice-preview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#334155] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Cô đọc lại
            </button>
            <button
              type="button"
              disabled={savingVoice}
              onClick={handleSaveTeacherVoiceClip}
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

        <div>
          <label className="block text-xs font-bold text-[#475569] mb-1">
            Tên giáo viên thiết kế học liệu (tùy chọn — để ghi nhận đúng tác giả khi nhiều cô cùng sử dụng)
          </label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Ví dụ: Cô Nguyễn Thị Thùy Nhung hoặc tên cô giáo thiết kế học liệu này..."
            className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
          />
        </div>

        {/* Optional Custom Teacher Audio Upload */}
        <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-[#EAF7F5] border border-[#328A80]/25">
          <Mic className="w-5 h-5 text-[#328A80] shrink-0" />
          <div className="flex-1 min-w-[200px]">
            <div className="text-xs font-bold text-[#21635B]">
              Tải tệp ghi âm giọng đọc của cô (MP3 / WAV / M4A — tùy chọn)
            </div>
            <div className="text-xs text-[#475569]">
              {customAudioName ? `Đã chọn: ${customAudioName}` : 'Nếu chưa tải tệp, Sơn Ca sẽ tự động đọc bằng giọng tiếng Việt.'}
            </div>
          </div>
          <label className="px-3.5 py-2 rounded-xl bg-white border border-[#7DD3FC] text-[#0369A1] font-bold text-xs cursor-pointer hover:bg-[#E0F2FE]">
            Chọn tệp âm thanh
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleUploadAudio(e.target.files?.[0])}
            />
          </label>
        </div>

        {/* Mode-Specific Builders */}
        {creatorKind === 'game' && (
          <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Câu hỏi hiển thị trên màn hình
                </label>
                <input
                  type="text"
                  value={questionPrompt}
                  onChange={(e) => setQuestionPrompt(e.target.value)}
                  placeholder="Ví dụ: Hình nào là chiếc bánh chưng ngày Tết?"
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Biểu tượng gợi mở</label>
                <input
                  type="text"
                  value={promptEmoji}
                  onChange={(e) => setPromptEmoji(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] text-center text-xl"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#475569]">
                  Các thẻ hình ảnh cho bé chạm chọn (đánh dấu 1 đáp án đúng)
                </label>
                {options.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => [
                        ...prev,
                        { label: `Lựa chọn ${prev.length + 1}`, emoji: '🌼', isCorrect: false },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm lựa chọn
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border space-y-2 ${
                      opt.isCorrect ? 'bg-[#F0FDF4] border-[#86EFAC]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="creator-correct"
                        checked={opt.isCorrect}
                        onChange={() =>
                          setOptions((prev) =>
                            prev.map((o, i) => ({ ...o, isCorrect: i === idx }))
                          )
                        }
                        aria-label={`Đáp án đúng ${idx + 1}`}
                      />
                      <input
                        type="text"
                        value={opt.emoji}
                        onChange={(e) =>
                          setOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, emoji: e.target.value } : o))
                          )
                        }
                        className="w-12 px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-center text-lg"
                      />
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) =>
                          setOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, label: e.target.value } : o))
                          )
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-semibold text-sm"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 pl-6">
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369A1] cursor-pointer hover:underline">
                        <ImagePlus className="w-4 h-4" />
                        {opt.imageUrl ? 'Đổi ảnh tải lên' : 'Tải ảnh thật của lớp (tùy chọn)'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleUploadOptionImage(idx, e.target.files?.[0])}
                        />
                      </label>
                      {opt.imageUrl && (
                        <img
                          src={opt.imageUrl}
                          alt={opt.label}
                          className="w-10 h-10 rounded-lg object-cover border border-[#CBD5E1]"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {creatorKind === 'story' && (
          <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
            {storyPages.map((pg, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-[#FDE68A] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pg.emojiScene}
                    onChange={(e) =>
                      setStoryPages((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, emojiScene: e.target.value } : p))
                      )
                    }
                    className="w-16 px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-center text-lg"
                  />
                  <input
                    type="text"
                    value={pg.sceneTitle}
                    onChange={(e) =>
                      setStoryPages((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, sceneTitle: e.target.value } : p))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-bold text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={pg.narration}
                  onChange={(e) =>
                    setStoryPages((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, narration: e.target.value } : p))
                    )
                  }
                  placeholder={`Nội dung lời kể trang ${idx + 1}...`}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">
                Câu hỏi trò chuyện cuối truyện
              </label>
              <input
                type="text"
                value={reflectionQuestion}
                onChange={(e) => setReflectionQuestion(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
              />
            </div>
          </div>
        )}

        {creatorKind === 'local_encyclopedia' && (
          <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
            <p className="text-xs font-bold text-[#475569]">
              3 điểm chạm khám phá trên bức tranh Bách khoa địa phương:
            </p>
            {hotspots.map((hs, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={hs.emoji}
                    onChange={(e) =>
                      setHotspots((prev) =>
                        prev.map((h, i) => (i === idx ? { ...h, emoji: e.target.value } : h))
                      )
                    }
                    className="w-14 px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-center text-lg"
                  />
                  <input
                    type="text"
                    value={hs.title}
                    onChange={(e) =>
                      setHotspots((prev) =>
                        prev.map((h, i) => (i === idx ? { ...h, title: e.target.value } : h))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white font-bold text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={hs.fact}
                  onChange={(e) =>
                    setHotspots((prev) =>
                      prev.map((h, i) => (i === idx ? { ...h, fact: e.target.value } : h))
                    )
                  }
                  placeholder="Điều thú vị Sơn Ca sẽ kể khi bé chạm vào..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold"
                />
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[#475569] mb-1">
            Gợi ý hoạt động trải nghiệm thực tế sau khi chơi
          </label>
          <input
            type="text"
            value={offlineExtension}
            onChange={(e) => setOfflineExtension(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CBD5E1] font-semibold text-sm"
          />
        </div>

        {notice && (
          <div className="rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] p-3.5 text-sm font-bold text-[#15803D] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => onPlayActivity(buildCustomActivity(), false)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Xem trước trực tiếp
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-base shadow-sm cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Lưu vào học liệu của cô
          </button>
        </div>
      </form>

      {/* Saved Custom Activities List */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display font-bold text-xl text-[#1E293B]">
          Học liệu riêng cô đã tạo ({customActivities.length})
        </h3>
        {customActivities.length === 0 ? (
          <p className="text-sm font-semibold text-[#64748B]">
            Cô chưa tạo học liệu riêng nào. Hãy dùng khung phía trên hoặc tab “Cô sáng tạo cùng AI” để bổ sung học liệu gắn với lớp học của mình nhé!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customActivities.map((act) => {
              const w = getWorldMeta(act.worldId);
              return (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#E2E8F0] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#64748B]">
                      {w.emoji} {w.shortName} · {act.ageGroups.map((a) => AGE_LABELS[a]).join(', ')}
                    </div>
                    <div className="font-display font-bold text-base text-[#1E293B] truncate">
                      {act.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <VoiceSpeakerButton
                      sourceId={`custom-saved-${act.id}`}
                      onClick={() =>
                        speakText(act.voiceInstruction || act.title, {
                          enabled: true,
                          forcePlay: true,
                          rate: 0.9,
                          volume: 0.85,
                          tone: act.payload.kind === 'storybook' ? 'story' : 'instruction',
                          customAudioDataUrl: act.customAudioDataUrl,
                          sourceId: `custom-saved-${act.id}`,
                          userTriggered: true,
                        })
                      }
                      size="icon"
                      variant="soft"
                      ariaLabel="Nghe thử lời cô"
                      showFeedbackBanner={false}
                      className="!w-9 !h-9 !rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => onPlayActivity(act, true)}
                      className="px-3 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs cursor-pointer"
                    >
                      Trình chiếu
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomActivity(act.id)}
                      className="w-9 h-9 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center cursor-pointer"
                      aria-label="Xóa học liệu này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
