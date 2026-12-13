import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { InclusiveSettings, StorybookPayload } from '../../types/app';
import {
  ENCOURAGEMENT_PHRASES,
  pickRandom,
  playCorrectChime,
  playGentleTryAgain,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface StorybookGameProps {
  payload: StorybookPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const StorybookGame: React.FC<StorybookGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [done, setDone] = useState(false);

  const currentPage = payload.pages[pageIdx];

  useEffect(() => {
    if (!showQuiz && currentPage) {
      speakText(currentPage.narration, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        tone: 'story',
        sourceId: `story-page-${pageIdx}`,
        userTriggered: false,
      });
    } else if (showQuiz) {
      speakText(payload.reflectionQuestion, {
        enabled: inclusive.soundEnabled,
        rate: inclusive.speechRate,
        volume: inclusive.voiceVolume,
        tone: 'question',
        sourceId: 'story-quiz-question',
        userTriggered: false,
      });
    }
  }, [
    pageIdx,
    showQuiz,
    currentPage,
    payload.reflectionQuestion,
    inclusive.soundEnabled,
    inclusive.speechRate,
    inclusive.voiceVolume,
  ]);

  if (showQuiz) {
    return (
      <div className="space-y-5">
        <div className="bg-[#FFF1F2] border-2 border-[#FECDD3] rounded-3xl p-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#BE123C]">
            Câu chuyện: {payload.storyTitle}
          </p>
          <h3 className="text-xl sm:text-2xl font-display font-bold text-[#1E293B]">
            {payload.reflectionQuestion}
          </h3>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="story-quiz-question"
              onClick={() =>
                speakText(payload.reflectionQuestion, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'question',
                  sourceId: 'story-quiz-question',
                  userTriggered: true,
                })
              }
              label="Nghe câu hỏi"
              size="sm"
              variant="warm"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {payload.reflectionOptions.map((opt) => {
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
                    setTimeout(() => onComplete(), 550);
                  } else {
                    playGentleTryAgain(inclusive.musicEffectsEnabled);
                    onGentleMistake(pickRandom(ENCOURAGEMENT_PHRASES));
                  }
                }}
                className={`p-5 rounded-3xl border-3 flex flex-col items-center gap-3 transition-all cursor-pointer ${
                  isHint
                    ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                    : 'bg-white border-[#E2E8F0] hover:border-[#FB7185] hover:bg-[#FFF1F2]'
                }`}
              >
                <span className="text-4xl">{opt.emoji}</span>
                <span className="font-bold text-base sm:text-lg text-[#1E293B] text-center">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowQuiz(false)}
            className="text-sm font-bold text-[#0284C7] hover:underline cursor-pointer"
          >
            Xem lại các trang truyện
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Storybook Open Page */}
      <div
        className={`rounded-3xl bg-gradient-to-br ${currentPage.bgGradient} border-2 border-white shadow-md p-6 sm:p-8 text-center min-h-[280px] flex flex-col items-center justify-between`}
      >
        <div className="w-full flex items-center justify-between text-xs font-bold text-[#475569]">
          <span>{payload.storyTitle}</span>
          <span className="tabular-nums">
            Trang {pageIdx + 1} / {payload.pages.length}
          </span>
        </div>

        <div className="my-5">
          <div className="text-5xl sm:text-7xl tracking-wider mb-4 animate-float-slow">
            {currentPage.emojiScene}
          </div>
          <h3 className="text-xl sm:text-2xl font-display font-bold text-[#1E293B] mb-2">
            {currentPage.sceneTitle}
          </h3>
          <p className="text-base sm:text-lg font-semibold text-[#1E293B] max-w-2xl mx-auto leading-relaxed">
            {currentPage.narration}
          </p>
          {currentPage.interactiveCue && (
            <p className="mt-3 text-sm font-bold text-[#0369A1] bg-white/75 inline-block px-4 py-1.5 rounded-full">
              {currentPage.interactiveCue}
            </p>
          )}
        </div>

        <VoiceSpeakerButton
          sourceId={`story-page-${pageIdx}`}
          onClick={() =>
            speakText(currentPage.narration, {
              enabled: inclusive.soundEnabled,
              rate: inclusive.speechRate,
              volume: inclusive.voiceVolume,
              tone: 'story',
              sourceId: `story-page-${pageIdx}`,
              userTriggered: true,
            })
          }
          label="Nghe lại trang này"
          size="md"
          variant="soft"
          showPauseWhileSpeaking
          reduceMotion={inclusive.reduceMotion}
        />
      </div>

      {/* Page Navigation Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={pageIdx === 0}
          onClick={() => {
            playTapSound(inclusive.musicEffectsEnabled);
            setPageIdx((p) => Math.max(0, p - 1));
          }}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-white border border-[#CBD5E1] text-[#334155] font-bold disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          Trang trước
        </button>

        <div className="flex items-center gap-2">
          {payload.pages.map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 rounded-full transition-all ${
                idx === pageIdx ? 'w-8 bg-[#E11D48]' : 'w-2.5 bg-[#CBD5E1]'
              }`}
            />
          ))}
        </div>

        {pageIdx < payload.pages.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              playTapSound(inclusive.musicEffectsEnabled);
              setPageIdx((p) => p + 1);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold cursor-pointer"
          >
            Trang sau
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              playTapSound(inclusive.musicEffectsEnabled);
              setShowQuiz(true);
            }}
            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold cursor-pointer"
          >
            Trò chuyện về truyện
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
