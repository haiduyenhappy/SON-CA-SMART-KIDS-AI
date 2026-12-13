import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import type { InclusiveSettings, MatchPairsPayload } from '../../types/app';
import {
  ENCOURAGEMENT_PHRASES,
  pickRandom,
  playDragPickSound,
  playGentleTryAgain,
  playPairMatchSound,
  playPatternCompleteSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface MatchPairsGameProps {
  payload: MatchPairsPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const MatchPairsGame: React.FC<MatchPairsGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [wiggleRightId, setWiggleRightId] = useState<string | null>(null);

  const shuffledRight = useMemo(() => {
    const arr = [...payload.pairs];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [payload]);

  const isLiteracySymbol = (val: string) => /^[0-9A-Za-zÀ-ỹ\s\-–]{1,8}$/.test(val.trim());

  const handleSelectLeft = (
    id: string,
    leftLabel: string,
    speakWord?: string,
    speakLang?: 'vi-VN' | 'en-US'
  ) => {
    if (matchedIds.includes(id)) return;
    playDragPickSound(inclusive.musicEffectsEnabled);
    const spoken = (speakWord || leftLabel || '').trim();
    if (spoken) {
      speakText(spoken, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        lang: speakLang,
        tone: 'literacy',
        sourceId: `match-left-${id}`,
        userTriggered: true,
      });
    }
    setSelectedLeft(id);
  };

  const handleSelectRight = (rightId: string) => {
    if (matchedIds.includes(rightId)) return;
    if (!selectedLeft) {
      onGentleMistake('Bé chạm chọn một thẻ ở cột bên trái trước rồi nối sang bên phải nhé!');
      return;
    }

    onAttempt();
    if (selectedLeft === rightId) {
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setJustMatchedId(rightId);
      setTimeout(() => setJustMatchedId((cur) => (cur === rightId ? null : cur)), 850);
      setSelectedLeft(null);

      if (next.length === payload.pairs.length) {
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
        setTimeout(() => onComplete(), 580);
      } else {
        playPairMatchSound(inclusive.musicEffectsEnabled);
      }
    } else {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      setWiggleRightId(rightId);
      setTimeout(() => setWiggleRightId((cur) => (cur === rightId ? null : cur)), 420);
      setSelectedLeft(null);
      onGentleMistake(pickRandom(ENCOURAGEMENT_PHRASES));
    }
  };

  const pairColors = [
    'bg-[#DCFCE7] border-[#22C55E]',
    'bg-[#E0F2FE] border-[#0284C7]',
    'bg-[#FEF3C7] border-[#EAB308]',
    'bg-[#F3E8FF] border-[#9333EA]',
  ];

  const getColorForMatched = (id: string) => {
    const idx = payload.pairs.findIndex((p) => p.id === id);
    return pairColors[idx % pairColors.length];
  };

  const nextHintId = hintActive
    ? payload.pairs.find((p) => !matchedIds.includes(p.id))?.id ?? null
    : null;

  const matchGuideText =
    'Chạm một thẻ ở cột bên trái, sau đó chạm thẻ tương ứng ở cột bên phải để ghép cặp nhé!';

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm sm:text-base font-bold text-[#475569]">
          Chạm 1 thẻ ở cột bên trái, sau đó chạm thẻ tương ứng ở cột bên phải để ghép cặp nhé!
        </p>
        <VoiceSpeakerButton
          sourceId="match-pairs-guide"
          onClick={() =>
            speakText(matchGuideText, {
              enabled: inclusive.soundEnabled,
              rate: inclusive.speechRate,
              volume: inclusive.voiceVolume,
              tone: 'instruction',
              sourceId: 'match-pairs-guide',
              userTriggered: true,
            })
          }
          label="Nghe hướng dẫn"
          size="sm"
          variant="soft"
          reduceMotion={inclusive.reduceMotion}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-8 max-w-3xl mx-auto">
        {/* Left Column */}
        <div className="space-y-3">
          {payload.pairs.map((p) => {
            const isMatched = matchedIds.includes(p.id);
            const isJustMatched = justMatchedId === p.id;
            const isSelected = selectedLeft === p.id;
            const isHint = nextHintId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectLeft(p.id, p.leftLabel, p.speakWord, p.speakLang)}
                disabled={isMatched}
                className={`relative w-full rounded-3xl p-4 sm:p-5 border-3 transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-95 ${
                  isMatched
                    ? `${getColorForMatched(p.id)} ${isJustMatched ? 'animate-gentle-pop' : ''}`
                    : isSelected
                    ? 'bg-[#E0F2FE] border-[#0284C7] ring-4 ring-[#7DD3FC]/60 scale-[1.03]'
                    : isHint
                    ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                    : 'bg-white border-[#E2E8F0] hover:border-[#38BDF8] shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`${inclusive.largeVisuals ? 'text-4xl' : 'text-3xl'} ${
                      isLiteracySymbol(p.leftEmoji) ? 'font-literacy' : 'font-display font-bold'
                    } shrink-0`}
                  >
                    {p.leftEmoji}
                  </span>
                  {!inclusive.iconPriorityMode && (
                    <span className="font-bold text-sm sm:text-base text-[#1E293B] text-left truncate">
                      {p.leftLabel}
                    </span>
                  )}
                </div>
                {isMatched && <Check className="w-5 h-5 text-[#15803D] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-3">
          {shuffledRight.map((p) => {
            const isMatched = matchedIds.includes(p.id);
            const isJustMatched = justMatchedId === p.id;
            const isWiggling = wiggleRightId === p.id;
            const isHint = nextHintId === p.id && (selectedLeft === p.id || !selectedLeft);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectRight(p.id)}
                disabled={isMatched}
                className={`relative w-full rounded-3xl p-4 sm:p-5 border-3 transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-95 ${
                  isMatched
                    ? `${getColorForMatched(p.id)} ${isJustMatched ? 'animate-gentle-pop' : ''}`
                    : isWiggling
                    ? 'bg-[#FFF7ED] border-[#FDBA74] animate-gentle-wiggle'
                    : isHint
                    ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                    : selectedLeft
                    ? 'bg-white border-[#7DD3FC] hover:bg-[#F0F9FF] shadow-sm'
                    : 'bg-white border-[#E2E8F0] hover:border-[#38BDF8] shadow-sm'
                }`}
              >
                {isJustMatched && !inclusive.reduceMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-3 text-xl animate-sparkle-up"
                  >
                    ✨
                  </span>
                )}
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`${inclusive.largeVisuals ? 'text-4xl' : 'text-3xl'} ${
                      isLiteracySymbol(p.rightEmoji) ? 'font-literacy' : ''
                    } shrink-0 ${p.rightIsShadow ? 'brightness-0 opacity-75' : ''}`}
                  >
                    {p.rightEmoji}
                  </span>
                  {!inclusive.iconPriorityMode && (
                    <span className="font-bold text-sm sm:text-base text-[#1E293B] text-left truncate">
                      {p.rightLabel}
                    </span>
                  )}
                </div>
                {isMatched && <Check className="w-5 h-5 text-[#15803D] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
