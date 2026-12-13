import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { HotspotExplorePayload, HotspotPoint, InclusiveSettings } from '../../types/app';
import {
  ENCOURAGEMENT_PHRASES,
  pickRandom,
  playCorrectChime,
  playGentleTryAgain,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface HotspotExploreGameProps {
  payload: HotspotExplorePayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const HotspotExploreGame: React.FC<HotspotExploreGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activePoint, setActivePoint] = useState<HotspotPoint | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [done, setDone] = useState(false);

  const handleTapPoint = (pt: HotspotPoint) => {
    playTapSound(inclusive.musicEffectsEnabled);
    setActivePoint(pt);
    if (!discoveredIds.includes(pt.id)) {
      setDiscoveredIds((prev) => [...prev, pt.id]);
    }
    speakText(`${pt.title}. ${pt.fact}`, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'stem',
      sourceId: `hotspot-point-${pt.id}`,
      userTriggered: true,
    });
  };

  const allDiscovered = discoveredIds.length >= payload.hotspots.length;

  return (
    <div className="space-y-5">
      {/* Illustrated Hotspot Scene */}
      <div
        className="relative rounded-3xl border-2 border-white shadow-md min-h-[250px] sm:min-h-[280px] p-5 overflow-hidden"
        style={{ background: payload.sceneBackdrop }}
      >
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#334155]">
          <span>{payload.sceneTitle}</span>
          <span className="bg-white/85 px-3 py-1 rounded-full tabular-nums">
            Đã khám phá: {discoveredIds.length} / {payload.hotspots.length}
          </span>
        </div>

        {payload.hotspots.map((pt) => {
          const isVisited = discoveredIds.includes(pt.id);
          const isSelected = activePoint?.id === pt.id;
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => handleTapPoint(pt)}
              style={{ left: `${pt.xPercent}%`, top: `${pt.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-3xl px-4 py-3 border-3 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-[#0284C7] scale-110 shadow-lg z-10'
                  : isVisited
                  ? 'bg-[#DCFCE7] border-[#22C55E] shadow-sm'
                  : 'bg-white/95 border-[#FACC15] shadow-md hover:scale-110'
              }`}
            >
              <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl'}>{pt.emoji}</span>
              <span className="text-xs font-bold text-[#1E293B] whitespace-nowrap">
                {pt.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Point Explanation Card */}
      {activePoint && (
        <div className="bg-white border-2 border-[#BAE6FD] rounded-3xl p-5 flex items-start justify-between gap-4 animate-bloom">
          <div className="flex items-start gap-3">
            <span className="text-4xl shrink-0">{activePoint.emoji}</span>
            <div>
              <h4 className="font-display font-bold text-lg text-[#0369A1]">
                {activePoint.title}
              </h4>
              <p className="text-sm sm:text-base font-semibold text-[#334155] leading-relaxed">
                {activePoint.fact}
              </p>
            </div>
          </div>
          <VoiceSpeakerButton
            sourceId={`hotspot-point-${activePoint.id}`}
            onClick={() =>
              speakText(`${activePoint.title}. ${activePoint.fact}`, {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'stem',
                sourceId: `hotspot-point-${activePoint.id}`,
                userTriggered: true,
              })
            }
            size="icon"
            variant="sky"
            reduceMotion={inclusive.reduceMotion}
            ariaLabel="Nghe lại thông tin"
          />
        </div>
      )}

      {/* Mini check-in question after exploring */}
      {!showQuiz ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowQuiz(true)}
            className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-display font-bold text-lg transition-colors cursor-pointer ${
              allDiscovered
                ? 'bg-[#16A34A] hover:bg-[#15803D] text-white shadow-md'
                : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {allDiscovered
              ? 'Trả lời câu hỏi nhỏ để hoàn thành nhé!'
              : 'Chơi câu hỏi khám phá ngay'}
          </button>
        </div>
      ) : (
        <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-5 space-y-4 animate-bloom text-center">
          <p className="font-display font-bold text-lg sm:text-xl text-[#1E293B]">
            {payload.checkQuestion}
          </p>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="hotspot-check-question"
              onClick={() =>
                speakText(payload.checkQuestion, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'question',
                  sourceId: 'hotspot-check-question',
                  userTriggered: true,
                })
              }
              label="Nghe câu hỏi"
              size="sm"
              variant="soft"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
            {payload.checkOptions.map((opt) => {
              const isHint = hintActive && opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    onAttempt();
                    if (opt.isCorrect) {
                      setDone(true);
                      playCorrectChime(inclusive.musicEffectsEnabled);
                      setTimeout(() => onComplete(), 520);
                    } else {
                      playGentleTryAgain(inclusive.musicEffectsEnabled);
                      onGentleMistake(pickRandom(ENCOURAGEMENT_PHRASES));
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 flex items-center justify-center gap-3 font-bold cursor-pointer transition-all ${
                    isHint
                      ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                      : 'bg-white border-[#CBD5E1] hover:border-[#0284C7]'
                  }`}
                >
                  <span className="text-3xl">{opt.emoji}</span>
                  <span className="text-sm sm:text-base text-[#1E293B]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
