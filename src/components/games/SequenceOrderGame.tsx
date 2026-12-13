import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { InclusiveSettings, SequenceOrderPayload, SequenceStep } from '../../types/app';
import {
  playCountSound,
  playGentleTryAgain,
  playPatternCompleteSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface SequenceOrderGameProps {
  payload: SequenceOrderPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const SequenceOrderGame: React.FC<SequenceOrderGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const shuffledSteps = useMemo(() => {
    const arr = [...payload.steps];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((s, idx) => s.orderIndex === idx) && arr.length >= 2) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }, [payload]);

  const [ordered, setOrdered] = useState<SequenceStep[]>([]);
  const [justPlacedIdx, setJustPlacedIdx] = useState<number | null>(null);
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const remaining = shuffledSteps.filter((s) => !ordered.some((o) => o.id === s.id));
  const nextExpectedIndex = ordered.length;

  const handlePickStep = (step: SequenceStep) => {
    if (done) return;
    onAttempt();

    if (step.orderIndex === nextExpectedIndex) {
      const next = [...ordered, step];
      setOrdered(next);
      setJustPlacedIdx(nextExpectedIndex);
      setTimeout(() => setJustPlacedIdx((cur) => (cur === nextExpectedIndex ? null : cur)), 850);

      if (next.length === payload.steps.length) {
        setDone(true);
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
        setTimeout(() => onComplete(), 620);
      } else {
        playCountSound(next.length, inclusive.musicEffectsEnabled);
      }
    } else {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      setWiggleId(step.id);
      setTimeout(() => setWiggleId((cur) => (cur === step.id ? null : cur)), 420);
      onGentleMistake(
        `Chúng mình đang tìm bước số ${nextExpectedIndex + 1} đấy! Bé quan sát lại xem điều gì xảy ra trước nhé!`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm sm:text-base font-bold text-[#475569]">
          Bé hãy chọn từng hình theo đúng thứ tự từ Bước 1 đến Bước {payload.steps.length} nhé!
        </p>
        <VoiceSpeakerButton
          sourceId="sequence-order-guide"
          onClick={() =>
            speakText(
              `Bé hãy chọn từng hình theo đúng thứ tự từ bước một đến bước ${payload.steps.length} nhé!`,
              {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'instruction',
                sourceId: 'sequence-order-guide',
                userTriggered: true,
              }
            )
          }
          label="Nghe hướng dẫn"
          size="sm"
          variant="soft"
          reduceMotion={inclusive.reduceMotion}
        />
      </div>

      {/* Ordered Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {payload.steps.map((_, idx) => {
          const placed = ordered[idx];
          const isJustPlaced = justPlacedIdx === idx;
          return (
            <div
              key={idx}
              className={`relative rounded-3xl p-5 border-3 min-h-[144px] flex flex-col items-center justify-center text-center transition-all ${
                placed
                  ? 'bg-[#DCFCE7] border-[#22C55E] animate-gentle-pop'
                  : idx === nextExpectedIndex
                  ? 'bg-[#E0F2FE] border-dashed border-[#0284C7]'
                  : 'bg-[#F8FAFC] border-dashed border-[#CBD5E1]'
              }`}
            >
              {isJustPlaced && !inclusive.reduceMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-3 text-xl animate-sparkle-up"
                >
                  ⭐
                </span>
              )}
              <span className="text-xs font-bold text-[#64748B] mb-2">Bước {idx + 1}</span>
              {placed ? (
                <>
                  <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl'}>
                    {placed.emoji}
                  </span>
                  <span className="mt-2 font-bold text-sm sm:text-base text-[#1E293B]">
                    {placed.label}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-[#64748B]">
                  {idx === nextExpectedIndex ? 'Chạm hình cho bước này nhé!' : 'Chờ xếp tiếp'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Remaining Cards */}
      {remaining.length > 0 && (
        <div className="bg-white border-2 border-[#E2E8F0] rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-[#475569]">
              Chạm vào hình xảy ra ở Bước {nextExpectedIndex + 1}:
            </span>
            {ordered.length > 0 && !done && (
              <button
                type="button"
                onClick={() => {
                  playTapSound(inclusive.musicEffectsEnabled);
                  setOrdered([]);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Xếp lại từ đầu
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {remaining.map((step) => {
              const isHint = hintActive && step.orderIndex === nextExpectedIndex;
              const isWiggling = wiggleId === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handlePickStep(step)}
                  className={`rounded-2xl p-4 border-2 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                    isWiggling
                      ? 'bg-[#FFF7ED] border-[#FDBA74] animate-gentle-wiggle'
                      : isHint
                      ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60 scale-[1.02]'
                      : 'bg-[#FFFDF7] border-[#CBD5E1] hover:border-[#38BDF8] hover:bg-[#F0F9FF]'
                  }`}
                >
                  <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl'}>
                    {step.emoji}
                  </span>
                  <span className="font-bold text-sm sm:text-base text-[#1E293B] text-center">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
