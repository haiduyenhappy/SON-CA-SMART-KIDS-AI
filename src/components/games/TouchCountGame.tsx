import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus } from 'lucide-react';
import type { InclusiveSettings, TouchCountPayload } from '../../types/app';
import {
  playCountSound,
  playGentleTryAgain,
  playPatternCompleteSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface TouchCountGameProps {
  payload: TouchCountPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const TouchCountGame: React.FC<TouchCountGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const totalShown = payload.totalDisplayed ?? Math.max(payload.targetCount + 2, 6);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [justPickedIdx, setJustPickedIdx] = useState<number | null>(null);
  const [currentQty, setCurrentQty] = useState<number>(payload.initialCount ?? 2);
  const [done, setDone] = useState(false);

  // Mode 1: Tap individual objects to count & collect targetCount
  const handlePickItem = (index: number) => {
    if (done) return;
    if (pickedIndices.includes(index)) return;

    const next = [...pickedIndices, index];
    setPickedIndices(next);
    setJustPickedIdx(index);
    setTimeout(() => setJustPickedIdx((cur) => (cur === index ? null : cur)), 900);
    onAttempt();
    playCountSound(next.length, inclusive.musicEffectsEnabled);

    if (next.length === payload.targetCount) {
      setDone(true);
      playPatternCompleteSound(inclusive.musicEffectsEnabled);
      speakText(`${next.length}`, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        tone: 'literacy',
      });
      // Give the final number word time to finish before ActivityPlayer celebrates
      setTimeout(() => onComplete(), 950);
    } else {
      speakText(`${next.length}`, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        tone: 'literacy',
      });
    }
  };

  // Mode 2: Add or Remove items until reaching targetCount
  const handleAdjust = (delta: number) => {
    if (done) return;
    const next = Math.max(0, Math.min(10, currentQty + delta));
    setCurrentQty(next);
    playCountSound(Math.max(1, next), inclusive.musicEffectsEnabled);
    speakText(`${next} ${payload.itemName}`, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'literacy',
    });
  };

  const handleCheckAddRemove = () => {
    if (done) return;
    onAttempt();
    if (currentQty === payload.targetCount) {
      setDone(true);
      playPatternCompleteSound(inclusive.musicEffectsEnabled);
      setTimeout(() => onComplete(), 600);
    } else {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      const msg =
        currentQty < payload.targetCount
          ? `Đang có ${currentQty} ${payload.itemName}, bé thêm một chút nữa cho đủ ${payload.targetCount} nhé!`
          : `Đang có ${currentQty} ${payload.itemName}, bé bớt một chút cho còn đúng ${payload.targetCount} nhé!`;
      onGentleMistake(msg);
    }
  };

  if (payload.mode === 'add_remove') {
    const promptLine = `Bé hãy thêm hoặc bớt để có đúng ${payload.targetCount} ${payload.itemName} nhé!`;
    return (
      <div className="space-y-6">
        <div className="bg-[#F0FDF4] border-2 border-[#BBF7D0] rounded-3xl p-5 text-center space-y-2">
          <p className="text-sm font-bold text-[#15803D]">{payload.sceneLabel}</p>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#1E293B]">
            Mục tiêu: Có đúng <span className="font-literacy text-[#0284C7] text-3xl">{payload.targetCount}</span> {payload.itemName}
          </p>
          <VoiceSpeakerButton
            sourceId="touch-count-add-remove"
            onClick={() =>
              speakText(promptLine, {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'question',
                sourceId: 'touch-count-add-remove',
                userTriggered: true,
              })
            }
            label="Nghe câu hỏi"
            size="sm"
            variant="soft"
            reduceMotion={inclusive.reduceMotion}
          />
        </div>

        {/* Visual Tray */}
        <div className="bg-white border-2 border-[#BAE6FD] rounded-3xl p-6 min-h-[160px] flex flex-wrap items-center justify-center gap-4">
          {currentQty === 0 ? (
            <span className="text-[#94A3B8] font-semibold">Khay đang trống — bé bấm nút Thêm nhé!</span>
          ) : (
            Array.from({ length: currentQty }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center animate-bloom"
              >
                <span className={inclusive.largeVisuals ? 'text-6xl' : 'text-5xl'}>
                  {payload.itemEmoji}
                </span>
                <span className="text-xs font-bold text-[#64748B] tabular-nums">{idx + 1}</span>
              </div>
            ))
          )}
        </div>

        {/* Big Add / Remove Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => handleAdjust(-1)}
            disabled={done || currentQty <= 0}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#BE123C] font-bold text-lg disabled:opacity-40 transition-transform active:scale-95 cursor-pointer"
          >
            <Minus className="w-6 h-6" />
            Bớt 1
          </button>

          <div className="px-6 py-3 rounded-2xl bg-[#FEF9C3] border-2 border-[#FDE047] font-display font-bold text-2xl text-[#854D0E] tabular-nums">
            Hiện có: {currentQty}
          </div>

          <button
            type="button"
            onClick={() => handleAdjust(1)}
            disabled={done || currentQty >= 10}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] font-bold text-lg disabled:opacity-40 transition-transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-6 h-6" />
            Thêm 1
          </button>
        </div>

        {hintActive && (
          <p className="text-center text-sm font-bold text-[#B45309] bg-[#FEF3C7] rounded-2xl py-2.5 px-4">
            Gợi ý: Hiện đang có {currentQty}, mục tiêu là {payload.targetCount} {payload.itemName}. Bé bấm{' '}
            {currentQty < payload.targetCount ? 'Thêm 1' : currentQty > payload.targetCount ? 'Bớt 1' : 'Kiểm tra ngay'} nhé!
          </p>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleCheckAddRemove}
            disabled={done}
            className="toy-btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-display font-bold text-xl cursor-pointer"
          >
            <CheckCircle2 className="w-6 h-6" />
            Xong rồi, kiểm tra nhé!
          </button>
        </div>
      </div>
    );
  }

  const countPromptLine = `Bé hãy chạm vào từng ${payload.itemName} để ${payload.actionVerb} đúng ${payload.targetCount} ${payload.itemName} nhé!`;

  // Count individual items mode
  return (
    <div className="space-y-6">
      <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-2 text-center sm:text-left">
          <p className="text-sm font-bold text-[#B45309]">{payload.sceneLabel}</p>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#1E293B]">
            Chạm vào từng {payload.itemName} để {payload.actionVerb}:{' '}
            <span className="font-literacy text-[#0284C7]">{payload.targetCount}</span> {payload.itemName}
          </p>
          <VoiceSpeakerButton
            sourceId="touch-count-pick"
            onClick={() =>
              speakText(countPromptLine, {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'question',
                sourceId: 'touch-count-pick',
                userTriggered: true,
              })
            }
            label="Nghe câu hỏi"
            size="sm"
            variant="soft"
            reduceMotion={inclusive.reduceMotion}
          />
        </div>
        <div className="px-5 py-3 rounded-2xl bg-white border-2 border-[#BAE6FD] font-literacy text-2xl text-[#0369A1] tabular-nums whitespace-nowrap shrink-0">
          Đã đếm: {pickedIndices.length} / {payload.targetCount}
        </div>
      </div>

      {/* Interactive Garden / Pond / Sky Canvas */}
      <div className="bg-gradient-to-b from-[#E0F2FE]/60 to-[#DCFCE7]/70 border-2 border-[#BBF7D0] rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {Array.from({ length: totalShown }).map((_, idx) => {
            const pickedOrder = pickedIndices.indexOf(idx);
            const isPicked = pickedOrder !== -1;
            const isJustPicked = justPickedIdx === idx;
            const highlightNext = hintActive && !isPicked && pickedIndices.length < payload.targetCount;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePickItem(idx)}
                disabled={isPicked || done}
                className={`relative rounded-3xl p-4 min-h-[104px] flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isPicked
                    ? 'bg-[#DCFCE7] border-2 border-[#22C55E] scale-95 animate-gentle-pop'
                    : highlightNext
                    ? 'bg-[#FEF9C3] border-2 border-[#EAB308] ring-4 ring-[#FDE047]/60 hover:scale-105'
                    : 'bg-white border-2 border-white shadow-sm hover:scale-108 hover:border-[#38BDF8] active:scale-95'
                }`}
              >
                {isJustPicked && !inclusive.reduceMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-2 text-lg font-display font-bold text-[#15803D] animate-sparkle-up"
                  >
                    +{pickedOrder + 1} ✨
                  </span>
                )}
                <span className={inclusive.largeVisuals ? 'text-6xl' : 'text-5xl'}>
                  {payload.itemEmoji}
                </span>
                {isPicked && (
                  <span className="mt-1 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#16A34A] text-white font-literacy text-base tabular-nums animate-bloom">
                    {pickedOrder + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collected Basket */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center gap-3 flex-wrap">
        <span className="text-sm font-bold text-[#475569]">Giỏ của bé:</span>
        {pickedIndices.length === 0 ? (
          <span className="text-sm text-[#94A3B8]">Chạm vào từng hình ở trên để đưa vào giỏ nhé!</span>
        ) : (
          pickedIndices.map((_, i) => (
            <span key={i} className="text-3xl animate-bloom">
              {payload.itemEmoji}
            </span>
          ))
        )}
      </div>
    </div>
  );
};
