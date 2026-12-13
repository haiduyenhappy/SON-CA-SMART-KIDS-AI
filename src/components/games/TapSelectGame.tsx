import React, { useMemo, useState } from 'react';
import type { InclusiveSettings, TapSelectPayload, VisualOption } from '../../types/app';
import {
  ENCOURAGEMENT_PHRASES,
  pickRandom,
  playCorrectChime,
  playGentleTryAgain,
  playPatternCompleteSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface TapSelectGameProps {
  payload: TapSelectPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

// Detect Vietnamese letters, uppercase/lowercase pairs (e.g. "A a", "Ă ă", "Đ đ") or numbers for clean literacy rendering
function isLiteracySymbol(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return /^[0-9A-Za-zÀ-ỹ\s\-–]{1,8}$/.test(trimmed);
}

function renderShapeSvg(shape: VisualOption['shapeSvg']) {
  switch (shape) {
    case 'circle':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20 mx-auto">
          <circle cx="50" cy="50" r="40" fill="#FB923C" stroke="#EA580C" strokeWidth="5" />
        </svg>
      );
    case 'square':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20 mx-auto">
          <rect x="14" y="14" width="72" height="72" rx="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="5" />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20 mx-auto">
          <polygon points="50,12 90,86 10,86" fill="#F43F5E" stroke="#BE123C" strokeWidth="5" strokeLinejoin="round" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg viewBox="0 0 120 100" className="w-24 h-20 mx-auto">
          <rect x="8" y="22" width="104" height="56" rx="6" fill="#4ADE80" stroke="#16A34A" strokeWidth="5" />
        </svg>
      );
    default:
      return null;
  }
}

export const TapSelectGame: React.FC<TapSelectGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [selectedWrongIds, setSelectedWrongIds] = useState<string[]>([]);
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [winnerOption, setWinnerOption] = useState<VisualOption | null>(null);

  // Shuffle options fresh for each playthrough; respect fewerOptions inclusive setting
  const displayOptions = useMemo(() => {
    const correct = payload.options.find((o) => o.isCorrect);
    const wrongs = payload.options.filter((o) => !o.isCorrect);
    const trimmedWrongs = inclusive.fewerOptions ? wrongs.slice(0, 1) : wrongs;
    const pool = correct ? [correct, ...trimmedWrongs] : [...payload.options];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }, [payload, inclusive.fewerOptions]);

  const handleChoose = (opt: VisualOption) => {
    if (solved) return;
    onAttempt();

    if (opt.isCorrect) {
      setSolved(true);
      setWinnerOption(opt);
      if (payload.patternSequence) {
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
      } else {
        playCorrectChime(inclusive.musicEffectsEnabled);
      }

      if (opt.speakText) {
        speakText(opt.speakText, {
          enabled: inclusive.soundEnabled,
          rate: inclusive.speechRate,
          volume: inclusive.voiceVolume,
          lang: opt.speakLang ?? 'vi-VN',
          tone: opt.speakLang === 'en-US' || isLiteracySymbol(opt.emoji) ? 'literacy' : 'encouragement',
        });
        setTimeout(() => onComplete(), 960);
      } else {
        setTimeout(() => onComplete(), 620);
      }
    } else {
      playTapSound(inclusive.musicEffectsEnabled);
      setTimeout(() => playGentleTryAgain(inclusive.musicEffectsEnabled), 90);
      setWiggleId(opt.id);
      setTimeout(() => setWiggleId((cur) => (cur === opt.id ? null : cur)), 420);
      if (!selectedWrongIds.includes(opt.id)) {
        setSelectedWrongIds((prev) => [...prev, opt.id]);
      }
      onGentleMistake(pickRandom(ENCOURAGEMENT_PHRASES));
    }
  };

  return (
    <div className="space-y-6">
      {/* Prompt Display */}
      <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-5 sm:p-6 text-center">
        {payload.patternSequence && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4">
            {payload.patternSequence.map((item, i) => (
              <div
                key={i}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-[#FCD34D] flex items-center justify-center text-3xl sm:text-4xl shadow-xs"
              >
                {item.emoji}
              </div>
            ))}
            <div
              className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center text-2xl sm:text-3xl font-display font-bold transition-all ${
                winnerOption
                  ? 'bg-[#DCFCE7] border-[#16A34A] text-3xl sm:text-4xl animate-gentle-pop shadow-sm'
                  : 'bg-[#E0F2FE] border-dashed border-[#0284C7] text-[#0284C7]'
              }`}
            >
              {winnerOption ? winnerOption.emoji : '?'}
              {winnerOption && !inclusive.reduceMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 text-xl animate-sparkle-up"
                >
                  ✨
                </span>
              )}
            </div>
          </div>
        )}

        {payload.promptEmoji && !payload.patternSequence && (
          <div className="text-4xl sm:text-6xl mb-3 tracking-wide leading-relaxed">
            {payload.promptEmoji}
          </div>
        )}

        <p
          className={`font-display font-bold text-[#1E293B] ${
            inclusive.largeVisuals ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {payload.promptText}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <VoiceSpeakerButton
            sourceId="tap-select-question"
            onClick={() =>
              speakText(payload.promptText, {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'question',
                sourceId: 'tap-select-question',
                userTriggered: true,
              })
            }
            label="Nghe câu hỏi"
            size="md"
            variant="soft"
            reduceMotion={inclusive.reduceMotion}
          />

          {payload.promptAudioText && (
            <VoiceSpeakerButton
              sourceId="tap-select-audio-cue"
              onClick={() =>
                speakText(payload.promptAudioText!, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  lang: payload.promptAudioLang ?? 'vi-VN',
                  tone: 'literacy',
                  sourceId: 'tap-select-audio-cue',
                  userTriggered: true,
                })
              }
              label={
                payload.promptAudioLang === 'en-US'
                  ? `Nghe phát âm: "${payload.promptAudioText}"`
                  : 'Nghe âm thanh gợi ý'
              }
              size="md"
              variant="primary"
              reduceMotion={inclusive.reduceMotion}
            />
          )}
        </div>
      </div>

      {/* Options Grid */}
      <div
        className={`grid gap-4 ${
          displayOptions.length === 2
            ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
            : displayOptions.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {displayOptions.map((opt) => {
          const isWrong = selectedWrongIds.includes(opt.id);
          const isWiggling = wiggleId === opt.id;
          const showHintGlow = hintActive && opt.isCorrect && !solved;
          const isWinner = solved && opt.isCorrect;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChoose(opt)}
              disabled={solved}
              className={`group relative rounded-3xl p-5 sm:p-6 border-3 transition-all flex flex-col items-center justify-center gap-3 min-h-[144px] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#0284C7] ${
                isWinner
                  ? 'bg-[#DCFCE7] border-[#16A34A] scale-[1.03] shadow-md animate-gentle-pop'
                  : isWiggling
                  ? 'bg-[#FFF7ED] border-[#FDBA74] animate-gentle-wiggle'
                  : showHintGlow
                  ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60 scale-[1.02]'
                  : isWrong
                  ? 'bg-[#F8FAFC] border-[#E2E8F0] opacity-55'
                  : 'bg-white border-[#E2E8F0] hover:border-[#38BDF8] hover:bg-[#F0F9FF] hover:-translate-y-1 shadow-sm active:scale-95'
              }`}
            >
              {isWinner && !inclusive.reduceMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-3 text-2xl animate-sparkle-up"
                >
                  🌟
                </span>
              )}

              {opt.imageUrl ? (
                <img
                  src={opt.imageUrl}
                  alt={opt.label}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 object-contain rounded-2xl"
                />
              ) : opt.shapeSvg ? (
                renderShapeSvg(opt.shapeSvg)
              ) : (
                <span
                  className={`select-none transition-transform group-hover:scale-110 ${
                    inclusive.largeVisuals ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'
                  } ${
                    isLiteracySymbol(opt.emoji)
                      ? 'font-literacy text-[#0F172A]'
                      : 'font-display font-bold text-[#0F172A]'
                  }`}
                  style={opt.scale ? { transform: `scale(${opt.scale})` } : undefined}
                >
                  {opt.emoji}
                </span>
              )}

              {(!inclusive.iconPriorityMode || payload.subType === 'english') && (
                <span
                  className={`font-bold text-center text-[#1E293B] leading-snug ${
                    inclusive.largeVisuals ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {opt.label}
                </span>
              )}

              {isWinner && (
                <span className="text-sm font-bold text-[#15803D]">Chính xác rồi!</span>
              )}
              {showHintGlow && (
                <span className="text-xs font-bold text-[#8F5B0D]">Gợi ý của Sơn Ca</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
