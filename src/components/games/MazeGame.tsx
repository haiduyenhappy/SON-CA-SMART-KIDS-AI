import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import type { InclusiveSettings, MazePathPayload } from '../../types/app';
import {
  playGentleTryAgain,
  playPatternCompleteSound,
  playRobotStepSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface MazeGameProps {
  payload: MazePathPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const MazeGame: React.FC<MazeGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [pos, setPos] = useState(payload.start);
  const [stepTick, setStepTick] = useState(0);
  const [visited, setVisited] = useState<string[]>([`${payload.start.r}-${payload.start.c}`]);
  const [done, setDone] = useState(false);

  const isWall = (r: number, c: number) => payload.walls.some((w) => w.r === r && w.c === c);

  const tryMove = (nr: number, nc: number) => {
    if (done) return;
    const dist = Math.abs(nr - pos.r) + Math.abs(nc - pos.c);
    if (dist !== 1) return;
    if (nr < 0 || nr >= payload.rows || nc < 0 || nc >= payload.cols) return;

    onAttempt();
    if (isWall(nr, nc)) {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      onGentleMistake('Ô này có bụi cây chặn đường rồi! Bé chọn ô đường sáng kế bên nhé!');
      return;
    }

    setPos({ r: nr, c: nc });
    setStepTick((t) => t + 1);
    setVisited((prev) => [...prev, `${nr}-${nc}`]);

    if (nr === payload.goal.r && nc === payload.goal.c) {
      setDone(true);
      playPatternCompleteSound(inclusive.musicEffectsEnabled);
      setTimeout(() => onComplete(), 520);
    } else {
      playRobotStepSound(inclusive.musicEffectsEnabled);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm sm:text-base font-bold text-[#475569]">
          Chạm vào ô đường sáng bên cạnh bạn nhỏ hoặc bấm nút mũi tên để tìm đường về đích nhé!
        </p>
        <VoiceSpeakerButton
          sourceId="maze-guide"
          onClick={() =>
            speakText(
              'Bé chạm vào ô đường sáng bên cạnh bạn nhỏ hoặc bấm các nút mũi tên để tìm đường về đích nhé!',
              {
                enabled: inclusive.soundEnabled,
                rate: inclusive.speechRate,
                volume: inclusive.voiceVolume,
                tone: 'instruction',
                sourceId: 'maze-guide',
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

      <div className="bg-gradient-to-br from-[#F3E8FF] to-[#E0F2FE] border-2 border-[#D8B4FE] rounded-3xl p-4 sm:p-5 max-w-md mx-auto">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${payload.cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: payload.rows * payload.cols }).map((_, idx) => {
            const r = Math.floor(idx / payload.cols);
            const c = idx % payload.cols;
            const wall = isWall(r, c);
            const isChar = pos.r === r && pos.c === c;
            const isGoal = payload.goal.r === r && payload.goal.c === c;
            const isAdj = Math.abs(r - pos.r) + Math.abs(c - pos.c) === 1 && !wall;
            const wasVisited = visited.includes(`${r}-${c}`);

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => tryMove(r, c)}
                disabled={wall || done}
                className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl transition-all ${
                  isChar
                    ? 'bg-[#BAE6FD] border-[#0284C7] scale-105 shadow-md'
                    : isGoal
                    ? 'bg-[#FEF9C3] border-[#EAB308] cursor-pointer'
                    : wall
                    ? 'bg-[#BBF7D0] border-[#86EFAC] cursor-not-allowed'
                    : isAdj
                    ? 'bg-white border-[#38BDF8] hover:bg-[#E0F2FE] cursor-pointer ring-2 ring-[#7DD3FC]/60'
                    : wasVisited
                    ? 'bg-[#E0F2FE]/60 border-white'
                    : 'bg-white/95 border-white'
                }`}
              >
                {isChar ? (
                  <span key={stepTick} className={inclusive.reduceMotion ? '' : 'animate-robot-hop'}>
                    {payload.characterEmoji}
                  </span>
                ) : isGoal ? (
                  <span className={inclusive.reduceMotion ? '' : 'animate-float-slow'}>
                    {payload.goalEmoji}
                  </span>
                ) : wall ? (
                  <span className="text-2xl">🌿</span>
                ) : isAdj && hintActive ? (
                  <span className="text-lg text-[#0284C7]">✨</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* On-screen arrow buttons for easy accessibility */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => tryMove(pos.r - 1, pos.c)}
          className="w-14 h-14 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0284C7] flex items-center justify-center cursor-pointer"
          aria-label="Đi lên"
        >
          <ArrowUp className="w-6 h-6 text-[#0369A1]" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => tryMove(pos.r, pos.c - 1)}
            className="w-14 h-14 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0284C7] flex items-center justify-center cursor-pointer"
            aria-label="Sang trái"
          >
            <ArrowLeft className="w-6 h-6 text-[#0369A1]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPos(payload.start);
              setVisited([`${payload.start.r}-${payload.start.c}`]);
            }}
            className="w-14 h-14 rounded-2xl bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center cursor-pointer"
            aria-label="Đi lại từ đầu"
            title="Đi lại từ đầu"
          >
            <RotateCcw className="w-5 h-5 text-[#475569]" />
          </button>
          <button
            type="button"
            onClick={() => tryMove(pos.r, pos.c + 1)}
            className="w-14 h-14 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0284C7] flex items-center justify-center cursor-pointer"
            aria-label="Sang phải"
          >
            <ArrowRight className="w-6 h-6 text-[#0369A1]" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => tryMove(pos.r + 1, pos.c)}
          className="w-14 h-14 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0284C7] flex items-center justify-center cursor-pointer"
          aria-label="Đi xuống"
        >
          <ArrowDown className="w-6 h-6 text-[#0369A1]" />
        </button>
      </div>
    </div>
  );
};
