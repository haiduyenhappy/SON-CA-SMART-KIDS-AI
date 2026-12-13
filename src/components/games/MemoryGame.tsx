import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Volume2 } from 'lucide-react';
import type { InclusiveSettings, MemoryGamePayload } from '../../types/app';
import {
  playGentleTone,
  playGentleTryAgain,
  playPairMatchSound,
  playPatternCompleteSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface MemoryGameProps {
  payload: MemoryGamePayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  // 1. FLIP PAIRS VARIANT
  const flipDeck = useMemo(() => {
    if (payload.variant !== 'flip_pairs') return [];
    const doubled = [...payload.items, ...payload.items].map((item, idx) => ({
      uid: `${item.id}-${idx}`,
      ...item,
    }));
    for (let i = doubled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
    }
    return doubled;
  }, [payload]);

  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  // 2. MISSING ITEM VARIANT
  const [missingPhase, setMissingPhase] = useState<'observe' | 'guess'>('observe');
  const [hiddenItemId] = useState<string>(
    () => payload.items[Math.floor(Math.random() * payload.items.length)]?.id ?? ''
  );

  // 3. SEQUENCE VISUAL & AUDIO VARIANTS
  const [seqPlayingIdx, setSeqPlayingIdx] = useState<number | null>(null);
  const [seqUserProgress, setSeqUserProgress] = useState<number>(0);
  const [seqReady, setSeqReady] = useState(false);

  const playSequenceDemo = (userTriggered = false) => {
    setSeqReady(false);
    setSeqUserProgress(0);
    // Allow soft audio playback when child explicitly taps "Nghe lại giai điệu",
    // unless global sound is turned off (in which case gentle visual cue still runs).
    const allowTone = inclusive.musicEffectsEnabled || (userTriggered && inclusive.soundEnabled);
    payload.items.forEach((item, idx) => {
      setTimeout(() => {
        setSeqPlayingIdx(idx);
        playGentleTone(item.noteFreq ?? 440 + idx * 90, 0.35, 'triangle', 0.14, allowTone);
      }, idx * 780 + 200);
    });
    if (userTriggered && !allowTone) {
      speakText('Âm thanh đang tắt, bé nhìn các thẻ sáng lên theo thứ tự hoặc bật loa trên thanh trên nhé!', {
        enabled: inclusive.soundEnabled,
        sourceId: 'memory-sequence-demo',
        userTriggered: true,
      });
    }
    setTimeout(() => {
      setSeqPlayingIdx(null);
      setSeqReady(true);
    }, payload.items.length * 780 + 350);
  };

  useEffect(() => {
    if (payload.variant === 'sequence_visual' || payload.variant === 'sequence_audio') {
      playSequenceDemo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload]);

  // --- Render Flip Pairs ---
  if (payload.variant === 'flip_pairs') {
    const handleFlip = (uid: string, itemId: string) => {
      if (flippedUids.includes(uid) || matchedPairIds.includes(itemId) || flippedUids.length >= 2) {
        return;
      }
      playTapSound(inclusive.musicEffectsEnabled);
      const nextFlipped = [...flippedUids, uid];
      setFlippedUids(nextFlipped);

      if (nextFlipped.length === 2) {
        onAttempt();
        const firstCard = flipDeck.find((c) => c.uid === nextFlipped[0]);
        const secondCard = flipDeck.find((c) => c.uid === nextFlipped[1]);
        if (firstCard && secondCard && firstCard.id === secondCard.id) {
          const nextMatched = [...matchedPairIds, firstCard.id];
          setMatchedPairIds(nextMatched);
          setFlippedUids([]);
          if (nextMatched.length === payload.items.length) {
            playPatternCompleteSound(inclusive.musicEffectsEnabled);
            setTimeout(() => onComplete(), 540);
          } else {
            playPairMatchSound(inclusive.musicEffectsEnabled);
          }
        } else {
          setTimeout(() => {
            setFlippedUids([]);
          }, 900);
        }
      }
    };

    const flipGuide =
      'Bé lật hai thẻ để tìm cặp giống nhau nhé. Không giới hạn thời gian, bé cứ thong thả khám phá!';

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm sm:text-base font-bold text-[#475569]">
            Lật 2 thẻ để tìm cặp giống nhau — không giới hạn thời gian, bé cứ thong thả nhé!
          </p>
          <VoiceSpeakerButton
            sourceId="memory-flip-guide"
            onClick={() =>
              speakText(flipGuide, {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'instruction',
                sourceId: 'memory-flip-guide',
                userTriggered: true,
              })
            }
            label="Nghe hướng dẫn"
            size="sm"
            variant="soft"
            reduceMotion={inclusive.reduceMotion}
          />
        </div>
        <div
          className={`grid gap-3 sm:gap-4 max-w-2xl mx-auto ${
            flipDeck.length <= 4 ? 'grid-cols-2' : flipDeck.length <= 6 ? 'grid-cols-3' : 'grid-cols-4'
          }`}
        >
          {flipDeck.map((card) => {
            const isOpen =
              flippedUids.includes(card.uid) || matchedPairIds.includes(card.id) || hintActive;
            const isMatched = matchedPairIds.includes(card.id);
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card.uid, card.id)}
                className={`aspect-square rounded-3xl border-3 flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isMatched
                    ? 'bg-[#DCFCE7] border-[#22C55E]'
                    : isOpen
                    ? 'bg-white border-[#38BDF8] shadow-md'
                    : 'bg-gradient-to-br from-[#BAE6FD] to-[#E0E7FF] border-white shadow-sm hover:scale-[1.03]'
                }`}
              >
                {isOpen ? (
                  <>
                    <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl sm:text-5xl'}>
                      {card.emoji}
                    </span>
                    {!inclusive.iconPriorityMode && (
                      <span className="text-xs font-bold text-[#334155] mt-1">{card.label}</span>
                    )}
                  </>
                ) : (
                  <span className="text-3xl sm:text-4xl opacity-80">🌿</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Render Missing Item ---
  if (payload.variant === 'missing_item') {
    const visibleNow =
      missingPhase === 'observe'
        ? payload.items
        : payload.items.filter((i) => i.id !== hiddenItemId);

    const handleGuessMissing = (id: string) => {
      onAttempt();
      if (id === hiddenItemId) {
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
        setTimeout(() => onComplete(), 520);
      } else {
        playGentleTryAgain(inclusive.musicEffectsEnabled);
        onGentleMistake('Hình này vẫn còn trên bàn đấy! Bé quan sát lại xem bạn nào vừa trốn nhé!');
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-6 text-center space-y-3">
          <p className="font-display font-bold text-xl text-[#1E293B]">
            {missingPhase === 'observe'
              ? 'Bé ngắm thật kỹ các hình trên bàn nhé!'
              : 'Ôi! Có 1 hình vừa đi trốn rồi — Bé đoán xem hình nào biến mất?'}
          </p>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="memory-missing-guide"
              onClick={() =>
                speakText(
                  missingPhase === 'observe'
                    ? 'Bé hãy ngắm thật kỹ các hình trên bàn rồi chạm nút Bé nhớ rồi nhé!'
                    : 'Ôi, có một hình vừa đi trốn rồi! Bé đoán xem hình nào biến mất nhé!',
                  {
                    enabled: inclusive.soundEnabled,
                    rate: inclusive.speechRate,
                    volume: inclusive.voiceVolume,
                    tone: 'question',
                    sourceId: 'memory-missing-guide',
                    userTriggered: true,
                  }
                )
              }
              label="Nghe câu hỏi"
              size="sm"
              variant="soft"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {visibleNow.map((item) => (
              <div
                key={item.id}
                className="bg-white border-2 border-[#E2E8F0] rounded-2xl p-4 min-w-[96px] flex flex-col items-center shadow-xs"
              >
                <span className="text-5xl">{item.emoji}</span>
                <span className="text-xs font-bold text-[#334155] mt-1">{item.label}</span>
              </div>
            ))}
            {missingPhase === 'guess' && (
              <div className="bg-[#E0F2FE] border-2 border-dashed border-[#0284C7] rounded-2xl p-4 min-w-[96px] min-h-[104px] flex items-center justify-center text-3xl font-display font-bold text-[#0284C7]">
                ?
              </div>
            )}
          </div>

          {missingPhase === 'observe' ? (
            <button
              type="button"
              onClick={() => {
                playTapSound(inclusive.musicEffectsEnabled);
                setMissingPhase('guess');
              }}
              className="mt-5 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-lg cursor-pointer"
            >
              <Eye className="w-5 h-5" />
              Bé nhớ rồi! Chơi trốn tìm nào
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMissingPhase('observe')}
              className="mt-4 text-sm font-bold text-[#0284C7] hover:underline cursor-pointer"
            >
              Xem lại bàn ban đầu một chút
            </button>
          )}
        </div>

        {missingPhase === 'guess' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            {payload.items.map((opt) => {
              const isHint = hintActive && opt.id === hiddenItemId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleGuessMissing(opt.id)}
                  className={`rounded-2xl p-4 border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    isHint
                      ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                      : 'bg-white border-[#CBD5E1] hover:border-[#38BDF8] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <span className="text-4xl">{opt.emoji}</span>
                  <span className="text-sm font-bold text-[#1E293B]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- Render Sequence Visual & Sequence Audio ---
  const handleSeqTap = (idx: number) => {
    if (!seqReady) return;
    const item = payload.items[idx];
    playGentleTone(item.noteFreq ?? 440 + idx * 90, 0.3, 'triangle', 0.16, inclusive.musicEffectsEnabled);
    onAttempt();

    if (idx === seqUserProgress) {
      const next = seqUserProgress + 1;
      setSeqUserProgress(next);
      if (next === payload.items.length) {
        setSeqReady(false);
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
        setTimeout(() => onComplete(), 560);
      }
    } else {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      setSeqUserProgress(0);
      onGentleMistake('Mình cùng xem lại chuỗi một lần nữa rồi chạm theo đúng thứ tự nhé!');
    }
  };

  return (
    <div className="space-y-6 text-center">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => playSequenceDemo(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-base cursor-pointer active:scale-95 transition-transform"
        >
          <Volume2 className="w-5 h-5" />
          {payload.variant === 'sequence_audio' ? 'Nghe lại giai điệu' : 'Xem lại chuỗi hình'}
        </button>
        <VoiceSpeakerButton
          sourceId="memory-seq-read"
          onClick={() =>
            speakText(
              `Bé hãy lắng nghe và chạm các thẻ theo thứ tự: ${payload.items
                .map((i) => i.label)
                .join(', ')} nhé!`,
              {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'instruction',
                sourceId: 'memory-seq-read',
                userTriggered: true,
              }
            )
          }
          label="Nghe cô đọc thứ tự"
          size="sm"
          variant="soft"
          reduceMotion={inclusive.reduceMotion}
        />
        <span className="text-sm font-bold text-[#475569] tabular-nums">
          Tiến độ: {seqUserProgress} / {payload.items.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {payload.items.map((item, idx) => {
          const isLit = seqPlayingIdx === idx;
          const isDone = idx < seqUserProgress;
          const isHintNext = hintActive && seqReady && idx === seqUserProgress;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSeqTap(idx)}
              disabled={!seqReady}
              className={`rounded-3xl p-5 border-3 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                isLit
                  ? 'bg-[#FEF08A] border-[#EAB308] scale-105 shadow-lg ring-4 ring-[#FDE047]'
                  : isDone
                  ? 'bg-[#DCFCE7] border-[#22C55E]'
                  : isHintNext
                  ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                  : 'bg-white border-[#CBD5E1] hover:border-[#38BDF8]'
              }`}
            >
              <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl'}>{item.emoji}</span>
              <span className="font-bold text-sm text-[#1E293B]">{item.label}</span>
              {(isDone || isHintNext) && (
                <span className="text-xs font-bold text-[#15803D]">Bước {idx + 1}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
