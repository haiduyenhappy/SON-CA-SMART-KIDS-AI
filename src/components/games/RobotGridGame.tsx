import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Lightbulb,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { InclusiveSettings, RobotGridPayload } from '../../types/app';
import {
  playGentleTryAgain,
  playPatternCompleteSound,
  playRobotCollectSound,
  playRobotStepSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

type Dir = 'up' | 'down' | 'left' | 'right';

interface RobotGridGameProps {
  payload: RobotGridPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

const DIR_META: Record<Dir, { label: string; symbol: string; color: string }> = {
  up: { label: 'Lên', symbol: '⬆️', color: 'bg-[#E0F2FE] border-[#38BDF8] text-[#0369A1]' },
  down: { label: 'Xuống', symbol: '⬇️', color: 'bg-[#DCFCE7] border-[#4ADE80] text-[#15803D]' },
  left: { label: 'Trái', symbol: '⬅️', color: 'bg-[#FEF3C7] border-[#FBBF24] text-[#B45309]' },
  right: { label: 'Phải', symbol: '➡️', color: 'bg-[#F3E8FF] border-[#C084FC] text-[#7E22CE]' },
};

export const RobotGridGame: React.FC<RobotGridGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const [commands, setCommands] = useState<Dir[]>(payload.initialBuggyProgram ?? []);
  const [robotPos, setRobotPos] = useState(payload.start);
  const [hopTick, setHopTick] = useState(0);
  const [trail, setTrail] = useState<string[]>([`${payload.start.r}-${payload.start.c}`]);
  const [collected, setCollected] = useState<string[]>([]);
  const [justCollectedCell, setJustCollectedCell] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [showHintBar, setShowHintBar] = useState(false);
  const timerIdsRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const addCommand = (dir: Dir) => {
    if (running || commands.length >= 14) return;
    playTapSound(inclusive.musicEffectsEnabled);
    setCommands((prev) => [...prev, dir]);
  };

  const removeCommandAt = (idx: number) => {
    if (running) return;
    playTapSound(inclusive.musicEffectsEnabled);
    setCommands((prev) => prev.filter((_, i) => i !== idx));
  };

  const resetRun = () => {
    clearTimers();
    setRunning(false);
    setActiveStepIdx(null);
    setRobotPos(payload.start);
    setTrail([`${payload.start.r}-${payload.start.c}`]);
    setCollected([]);
    setJustCollectedCell(null);
  };

  const resetAll = () => {
    playTapSound(inclusive.musicEffectsEnabled);
    resetRun();
    setCommands(payload.initialBuggyProgram ?? []);
  };

  const runProgram = () => {
    if (running) return;
    if (commands.length === 0) {
      onGentleMistake('Bé hãy chọn ít nhất một thẻ mũi tên trước khi bấm "Robot đi nào!" nhé!');
      return;
    }

    onAttempt();
    resetRun();
    setRunning(true);

    let r = payload.start.r;
    let c = payload.start.c;
    const foundCollectibles = new Set<string>();
    let failedReason: string | null = null;

    commands.forEach((dir, stepIdx) => {
      const tid = window.setTimeout(() => {
        if (failedReason) return;
        setActiveStepIdx(stepIdx);
        let nr = r;
        let nc = c;
        if (dir === 'up') nr -= 1;
        if (dir === 'down') nr += 1;
        if (dir === 'left') nc -= 1;
        if (dir === 'right') nc += 1;

        const outOfBounds = nr < 0 || nr >= payload.rows || nc < 0 || nc >= payload.cols;
        const hitObstacle = payload.obstacles.some((o) => o.r === nr && o.c === nc);

        if (outOfBounds || hitObstacle) {
          failedReason = hitObstacle
            ? 'Ôi, Robot gặp chướng ngại vật rồi! Bé thử đổi hướng vòng qua nhé!'
            : 'Ôi, Robot chạm mép bản đồ rồi! Bé chỉnh lại hướng mũi tên nhé!';
          playGentleTryAgain(inclusive.musicEffectsEnabled);
          setRunning(false);
          onGentleMistake(failedReason);
          return;
        }

        r = nr;
        c = nc;
        setRobotPos({ r, c });
        setHopTick((t) => t + 1);
        setTrail((prev) => (prev.includes(`${r}-${c}`) ? prev : [...prev, `${r}-${c}`]));

        const colMatch = payload.collectibles?.find((item) => item.r === r && item.c === c);
        if (colMatch) {
          const key = `${colMatch.r}-${colMatch.c}`;
          if (!foundCollectibles.has(key)) {
            foundCollectibles.add(key);
            setCollected(Array.from(foundCollectibles));
            setJustCollectedCell(key);
            setTimeout(() => setJustCollectedCell((cur) => (cur === key ? null : cur)), 850);
            playRobotCollectSound(inclusive.musicEffectsEnabled);
          } else {
            playRobotStepSound(inclusive.musicEffectsEnabled);
          }
        } else {
          playRobotStepSound(inclusive.musicEffectsEnabled);
        }

        // Last command evaluation
        if (stepIdx === commands.length - 1) {
          const checkTid = window.setTimeout(() => {
            setRunning(false);
            setActiveStepIdx(null);
            const reachedGoal = r === payload.goal.r && c === payload.goal.c;
            const totalNeed = payload.collectibles?.length ?? 0;
            if (reachedGoal && foundCollectibles.size >= totalNeed) {
              playPatternCompleteSound(inclusive.musicEffectsEnabled);
              setTimeout(() => onComplete(), 450);
            } else if (reachedGoal && foundCollectibles.size < totalNeed) {
              playGentleTryAgain(inclusive.musicEffectsEnabled);
              onGentleMistake(
                'Robot tới đích rồi nhưng còn quên thu thập đồ vật trên đường đấy! Bé thử thêm đường đi qua đồ vật nhé!'
              );
            } else {
              playGentleTryAgain(inclusive.musicEffectsEnabled);
              onGentleMistake(
                'Robot sắp tới nơi rồi! Bé quan sát thêm xem cần thêm hay chỉnh mũi tên nào nhé!'
              );
            }
          }, 360);
          timerIdsRef.current.push(checkTid);
        }
      }, stepIdx * 480 + 180);

      timerIdsRef.current.push(tid);
    });
  };

  const applyHint = () => {
    setShowHintBar(true);
    playTapSound(inclusive.musicEffectsEnabled);
  };

  return (
    <div className="space-y-5">
      {payload.mode === 'debug' && (
        <div className="bg-[#FEF3C7] border border-[#FCD34D] rounded-2xl px-4 py-3 text-center text-sm font-bold text-[#92400E]">
          Nhiệm vụ Sửa lỗi: Hàng thẻ mũi tên đang có bước chưa đúng! Bé chạm vào thẻ sai để gỡ bỏ rồi thêm thẻ đúng nhé!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Grid Board */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#EEF2FF] to-[#E0F2FE] border-2 border-[#C7D2FE] rounded-3xl p-4 sm:p-5">
          <div
            className="grid gap-2 max-w-md mx-auto"
            style={{ gridTemplateColumns: `repeat(${payload.cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: payload.rows * payload.cols }).map((_, idx) => {
              const r = Math.floor(idx / payload.cols);
              const c = idx % payload.cols;
              const cellKey = `${r}-${c}`;
              const isRobot = robotPos.r === r && robotPos.c === c;
              const isGoal = payload.goal.r === r && payload.goal.c === c;
              const obstacle = payload.obstacles.find((o) => o.r === r && o.c === c);
              const collectible = payload.collectibles?.find((item) => item.r === r && item.c === c);
              const isCollected = collectible && collected.includes(cellKey);
              const isJustCollected = justCollectedCell === cellKey;
              const isTrail = trail.includes(cellKey) && !isRobot;

              return (
                <div
                  key={cellKey}
                  className={`relative aspect-square rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl transition-all ${
                    isRobot
                      ? 'bg-[#C7D2FE] border-[#4F46E5] shadow-md scale-105'
                      : isGoal
                      ? 'bg-[#FEF9C3] border-[#EAB308]'
                      : obstacle
                      ? 'bg-[#E2E8F0] border-[#CBD5E1]'
                      : isTrail
                      ? 'bg-[#E0E7FF]/75 border-[#C7D2FE]'
                      : 'bg-white/95 border-white'
                  }`}
                >
                  {isJustCollected && !inclusive.reduceMotion && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 text-xl animate-sparkle-up"
                    >
                      ✨
                    </span>
                  )}

                  {isRobot ? (
                    <span
                      key={hopTick}
                      className={inclusive.reduceMotion ? '' : 'animate-robot-hop'}
                      aria-label="Robot Thông Thái"
                    >
                      🤖
                    </span>
                  ) : obstacle ? (
                    <span>{obstacle.emoji}</span>
                  ) : isGoal ? (
                    <span className={inclusive.reduceMotion ? '' : 'animate-float-slow'}>
                      {payload.goalEmoji}
                    </span>
                  ) : collectible && !isCollected ? (
                    <span className={inclusive.reduceMotion ? '' : 'animate-float-slow'}>
                      {collectible.emoji}
                    </span>
                  ) : isTrail ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#818CF8]/65" aria-hidden="true" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Arrow Cards & Program Queue */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border-2 border-[#E2E8F0] rounded-3xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-sm font-bold text-[#475569]">
                1. Chọn thẻ mũi tên để xếp đường cho Robot:
              </p>
              <VoiceSpeakerButton
                sourceId="robot-grid-guide"
                onClick={() =>
                  speakText(
                    'Bé hãy chạm các thẻ mũi tên lên, xuống, trái, phải để xếp đường cho bạn Robot về đích, rồi bấm Robot đi nào nhé!',
                    {
                      enabled: inclusive.soundEnabled,
                      rate: inclusive.speechRate,
                      volume: inclusive.voiceVolume,
                      tone: 'instruction',
                      sourceId: 'robot-grid-guide',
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
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { dir: 'up' as const, icon: ArrowUp, label: 'Lên' },
                  { dir: 'down' as const, icon: ArrowDown, label: 'Xuống' },
                  { dir: 'left' as const, icon: ArrowLeft, label: 'Trái' },
                  { dir: 'right' as const, icon: ArrowRight, label: 'Phải' },
                ] as const
              ).map(({ dir, icon: Icon, label }) => (
                <button
                  key={dir}
                  type="button"
                  disabled={running}
                  onClick={() => addCommand(dir)}
                  className={`py-3 px-2 rounded-2xl border-2 font-bold flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer ${DIR_META[dir].color}`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs sm:text-sm">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Command Queue */}
          <div className="bg-[#F8FAFC] border-2 border-[#CBD5E1] rounded-3xl p-4 min-h-[110px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-[#475569]">
                2. Hàng hướng dẫn của Robot ({commands.length} bước):
              </span>
              {commands.length > 0 && !running && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound(inclusive.musicEffectsEnabled);
                    resetRun();
                    setCommands([]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#E11D48] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa hết
                </button>
              )}
            </div>

            {commands.length === 0 ? (
              <p className="text-sm text-[#94A3B8] py-3 text-center">
                Chạm vào các thẻ mũi tên ở trên để thêm bước đi cho Robot nhé!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {commands.map((dir, idx) => (
                  <button
                    key={`${dir}-${idx}`}
                    type="button"
                    onClick={() => removeCommandAt(idx)}
                    disabled={running}
                    title="Chạm để bỏ bước này"
                    className={`px-3 py-2 rounded-xl border-2 font-bold text-sm flex items-center gap-1 transition-all cursor-pointer animate-bloom ${
                      activeStepIdx === idx
                        ? 'bg-[#4F46E5] border-[#312E81] text-white scale-110 shadow-sm'
                        : DIR_META[dir].color
                    }`}
                  >
                    <span>{DIR_META[dir].symbol}</span>
                    <span className="text-xs">{idx + 1}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {(hintActive || showHintBar) && (
            <div className="bg-[#FEF9C3] border border-[#FDE047] rounded-2xl p-3.5 text-sm">
              <p className="font-bold text-[#854D0E] mb-1">Gợi ý đường đi an toàn:</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {payload.hintSolution.map((d, i) => (
                  <span key={i} className="bg-white px-2 py-1 rounded-lg text-xs font-bold text-[#1E293B]">
                    {DIR_META[d].symbol} {DIR_META[d].label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={runProgram}
              disabled={running}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-display font-bold text-lg shadow-md disabled:opacity-60 cursor-pointer whitespace-nowrap active:scale-95 transition-transform"
            >
              <Play className="w-5 h-5 fill-current" />
              Robot đi nào!
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 px-4 py-4 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:bg-[#F1F5F9] text-[#334155] font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Thử lại
            </button>
            <button
              type="button"
              onClick={applyHint}
              className="inline-flex items-center gap-1.5 px-4 py-4 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Lightbulb className="w-4 h-4" />
              Bé cần gợi ý
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
