import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FlaskConical, Sparkles } from 'lucide-react';
import type { InclusiveSettings, StemLabPayload } from '../../types/app';
import {
  playExperimentActionSound,
  playInstrumentSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface StemLabGameProps {
  payload: StemLabPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

const STEPS = [
  '1. Quan sát',
  '2. Dự đoán',
  '3. Thử nghiệm',
  '4. Chia sẻ',
  '5. Vận dụng',
];

export const StemLabGame: React.FC<StemLabGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(0);
  const [predictedId, setPredictedId] = useState<string | null>(null);
  const [testedIds, setTestedIds] = useState<string[]>([]);
  const [activeNote, setActiveNote] = useState<string>('');
  const [mixedColor, setMixedColor] = useState<string>('#E0F2FE');
  const [reactionTick, setReactionTick] = useState(0);

  const handleTestItem = (item: StemLabPayload['experimentItems'][number]) => {
    onAttempt();
    if (!testedIds.includes(item.id)) {
      setTestedIds((prev) => [...prev, item.id]);
    }
    setActiveNote(item.explanation);
    setReactionTick((t) => t + 1);

    if (payload.experimentType === 'color_mix' && item.property.startsWith('#')) {
      setMixedColor(item.property);
    }

    if (payload.experimentType === 'sound_wave') {
      const inst =
        item.property === 'drum'
          ? 'drum'
          : item.property === 'bell'
          ? 'bell'
          : 'xylophone';
      playInstrumentSound(inst, 587.33, inclusive.musicEffectsEnabled);
    } else if (payload.experimentType === 'sink_float') {
      playExperimentActionSound('water', inclusive.musicEffectsEnabled);
    } else if (payload.experimentType === 'plant_growth') {
      playExperimentActionSound('grow', inclusive.musicEffectsEnabled);
    } else if (payload.experimentType === 'color_mix') {
      playExperimentActionSound('mix', inclusive.musicEffectsEnabled);
    } else {
      playExperimentActionSound('sparkle', inclusive.musicEffectsEnabled);
    }

    speakText(item.explanation, {
      enabled: inclusive.soundEnabled,
      rate: inclusive.speechRate,
      volume: inclusive.voiceVolume,
      tone: 'stem',
    });
  };

  const renderInteractiveStage = () => {
    // Sink/Float Water Tank with gentle splash ripple
    if (payload.experimentType === 'sink_float') {
      return (
        <div className="relative rounded-3xl bg-gradient-to-b from-[#F0F9FF] to-[#E0F2FE] border-2 border-[#7DD3FC] p-5 overflow-hidden min-h-[210px] flex flex-col justify-between">
          <div className="text-xs font-bold text-[#0369A1] text-center mb-2">
            Chậu nước thí nghiệm — Chạm các đồ vật bên dưới để thả vào nước!
          </div>
          <div className="relative h-36 rounded-2xl bg-gradient-to-b from-[#BAE6FD]/70 to-[#38BDF8]/70 border-2 border-[#0284C7]/30 overflow-hidden">
            {reactionTick > 0 && !inclusive.reduceMotion && (
              <span
                key={reactionTick}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-4 border-white/80 animate-water-ripple"
              />
            )}
            {/* Floating row */}
            <div className="absolute top-3 left-0 right-0 flex items-center justify-around px-4">
              {payload.experimentItems
                .filter((i) => testedIds.includes(i.id) && i.property === 'float')
                .map((i) => (
                  <div
                    key={i.id}
                    className={`flex flex-col items-center ${inclusive.reduceMotion ? '' : 'animate-float-slow'}`}
                  >
                    <span className="text-4xl">{i.emoji}</span>
                    <span className="text-[11px] font-bold bg-white/90 text-[#0369A1] px-2 py-0.5 rounded-full">
                      Nổi
                    </span>
                  </div>
                ))}
            </div>
            {/* Sunk row */}
            <div className="absolute bottom-2 left-0 right-0 flex items-center justify-around px-4">
              {payload.experimentItems
                .filter((i) => testedIds.includes(i.id) && i.property === 'sink')
                .map((i) => (
                  <div key={i.id} className="flex flex-col items-center animate-bloom">
                    <span className="text-4xl">{i.emoji}</span>
                    <span className="text-[11px] font-bold bg-white/90 text-[#92400E] px-2 py-0.5 rounded-full">
                      Chìm
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      );
    }

    // Color Mixing Bowl with gentle pop reaction
    if (payload.experimentType === 'color_mix') {
      return (
        <div className="rounded-3xl bg-white border-2 border-[#E2E8F0] p-6 flex flex-col items-center justify-center min-h-[190px]">
          <div className="relative">
            <div
              key={reactionTick}
              className={`w-36 h-36 rounded-full border-4 border-white shadow-inner flex items-center justify-center transition-colors duration-500 ${
                reactionTick > 0 && !inclusive.reduceMotion ? 'animate-gentle-pop' : ''
              }`}
              style={{ backgroundColor: mixedColor }}
            >
              <span className="text-4xl">🎨</span>
            </div>
            {reactionTick > 0 && !inclusive.reduceMotion && (
              <span
                key={`spark-${reactionTick}`}
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-2 text-2xl animate-sparkle-up"
              >
                ✨
              </span>
            )}
          </div>
          <p className="mt-3 text-sm font-bold text-[#475569]">
            Chiếc cốc pha màu kỳ diệu — Chạm vào công thức bên dưới để trộn màu!
          </p>
        </div>
      );
    }

    // Plant Growth visual with sprouting pop
    if (payload.experimentType === 'plant_growth') {
      const stageCount = testedIds.length;
      const icons = ['🫘', '🌱', '🪴', '🌻'];
      return (
        <div className="rounded-3xl bg-gradient-to-b from-[#E0F2FE] via-[#F0FDF4] to-[#FEF3C7] border-2 border-[#86EFAC] p-6 flex flex-col items-center justify-center min-h-[190px]">
          <div className="relative">
            <div key={stageCount} className="text-6xl mb-2 animate-bloom">
              {icons[Math.min(Math.max(stageCount - 1, 0), icons.length - 1)]}
            </div>
            {reactionTick > 0 && !inclusive.reduceMotion && (
              <span
                key={`grow-${reactionTick}`}
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-5 text-2xl animate-sparkle-up"
              >
                ✨
              </span>
            )}
          </div>
          <p className="text-sm font-bold text-[#166534]">
            {stageCount === 0
              ? 'Chậu đất đang chờ bé gieo hạt và chăm sóc!'
              : `Cây đậu đã phát triển đến bước ${stageCount} / ${payload.experimentItems.length}!`}
          </p>
        </div>
      );
    }

    // General Interactive STEM Discovery Table
    return (
      <div className="rounded-3xl bg-gradient-to-r from-[#FEF9C3]/70 via-[#E0F2FE]/60 to-[#DCFCE7]/70 border-2 border-[#BAE6FD] p-5 min-h-[170px] flex flex-col items-center justify-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-4 mb-2">
          {testedIds.length === 0 ? (
            <span className="text-5xl">🧪✨</span>
          ) : (
            payload.experimentItems
              .filter((i) => testedIds.includes(i.id))
              .map((i) => (
                <div key={i.id} className="bg-white/90 rounded-2xl px-4 py-2 shadow-xs animate-bloom">
                  <span className="text-4xl block">{i.emoji}</span>
                  <span className="text-xs font-bold text-[#334155]">{i.label}</span>
                </div>
              ))
          )}
        </div>
        <p className="text-sm font-bold text-[#0369A1]">
          {testedIds.length === 0
            ? 'Bé chạm vào từng nút bên dưới để bắt đầu thử nghiệm nhé!'
            : `Bé đã thử nghiệm ${testedIds.length} / ${payload.experimentItems.length} điều thú vị!`}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* 5-step STEM progress bar */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              if (idx <= step) {
                playTapSound(inclusive.musicEffectsEnabled);
                setStep(idx);
              }
            }}
            className={`py-2 px-1 sm:px-2 rounded-xl text-xs font-bold transition-colors text-center truncate cursor-pointer ${
              idx === step
                ? 'bg-[#D97706] text-white shadow-xs'
                : idx < step
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : 'bg-[#F1F5F9] text-[#94A3B8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Step 1: Quan sát */}
      {step === 0 && (
        <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto">
            <FlaskConical className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-display font-bold text-[#1E293B]">Bước 1: Bé cùng Quan sát</h3>
          <p className="text-base sm:text-lg font-semibold text-[#334155] max-w-xl mx-auto leading-relaxed">
            {payload.observePrompt}
          </p>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="stem-observe"
              onClick={() =>
                speakText(payload.observePrompt, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'stem',
                  sourceId: 'stem-observe',
                  userTriggered: true,
                })
              }
              label="Nghe lời hướng dẫn"
              size="sm"
              variant="soft"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {payload.experimentItems.map((it) => (
              <div key={it.id} className="bg-white border border-[#FDE68A] rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <span className="text-3xl">{it.emoji}</span>
                <span className="font-bold text-sm text-[#1E293B]">{it.label}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              playTapSound(inclusive.musicEffectsEnabled);
              setStep(1);
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#D97706] hover:bg-[#B45309] text-white font-display font-bold text-lg cursor-pointer"
          >
            Sang bước Dự đoán
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Step 2: Dự đoán */}
      {step === 1 && (
        <div className="bg-white border-2 border-[#BAE6FD] rounded-3xl p-6 text-center space-y-5">
          <h3 className="text-2xl font-display font-bold text-[#1E293B]">Bước 2: Bé cùng Dự đoán</h3>
          <p className="text-lg font-bold text-[#0369A1]">{payload.predictQuestion}</p>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="stem-predict"
              onClick={() =>
                speakText(payload.predictQuestion, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'stem',
                  sourceId: 'stem-predict',
                  userTriggered: true,
                })
              }
              label="Nghe câu hỏi dự đoán"
              size="sm"
              variant="soft"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            {payload.predictOptions.map((opt) => {
              const selected = predictedId === opt.id;
              const isHint = hintActive && opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playTapSound(inclusive.musicEffectsEnabled);
                    setPredictedId(opt.id);
                    onAttempt();
                  }}
                  className={`p-5 rounded-3xl border-3 flex flex-col items-center gap-2 transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? 'bg-[#E0F2FE] border-[#0284C7] scale-[1.02] animate-gentle-pop'
                      : isHint
                      ? 'bg-[#FEF9C3] border-[#EAB308]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#38BDF8]'
                  }`}
                >
                  <span className="text-4xl">{opt.emoji}</span>
                  <span className="font-bold text-base text-[#1E293B]">{opt.label}</span>
                </button>
              );
            })}
          </div>
          {predictedId && (
            <div className="space-y-3 animate-bloom">
              <p className="text-sm font-bold text-[#15803D]">
                Dự đoán thú vị lắm! Bây giờ chúng mình cùng làm thí nghiệm kiểm chứng nhé!
              </p>
              <button
                type="button"
                onClick={() => {
                  playTapSound(inclusive.musicEffectsEnabled);
                  setStep(2);
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-lg cursor-pointer"
              >
                Bắt đầu Thử nghiệm
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Thử nghiệm */}
      {step === 2 && (
        <div className="space-y-4">
          {renderInteractiveStage()}

          {activeNote && (
            <div className="bg-[#DCFCE7] border border-[#86EFAC] rounded-2xl p-4 text-center font-bold text-[#166534] animate-bloom">
              {activeNote}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {payload.experimentItems.map((item) => {
              const tested = testedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTestItem(item)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                    tested
                      ? 'bg-[#FEF9C3] border-[#EAB308]'
                      : 'bg-white border-[#CBD5E1] hover:border-[#0284C7] hover:-translate-y-0.5 shadow-xs'
                  }`}
                >
                  <span className="text-4xl">{item.emoji}</span>
                  <span className="text-sm font-bold text-[#1E293B] text-center">{item.label}</span>
                  <span className="text-xs font-bold text-[#0284C7]">
                    {tested ? 'Đã thử ✓' : 'Chạm thử ngay'}
                  </span>
                </button>
              );
            })}
          </div>

          {testedIds.length >= Math.min(2, payload.experimentItems.length) && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  playTapSound(inclusive.musicEffectsEnabled);
                  setStep(3);
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-lg cursor-pointer"
              >
                Sang bước Chia sẻ điều bé khám phá
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Chia sẻ */}
      {step === 3 && (
        <div className="bg-[#F3E8FF]/60 border-2 border-[#D8B4FE] rounded-3xl p-6 text-center space-y-4">
          <div className="text-5xl">💬🌟</div>
          <h3 className="text-2xl font-display font-bold text-[#1E293B]">
            Bước 4: Chia sẻ điều bé khám phá
          </h3>
          <p className="text-lg font-semibold text-[#334155] max-w-xl mx-auto">
            {payload.sharePrompt}
          </p>
          <div className="flex justify-center">
            <VoiceSpeakerButton
              sourceId="stem-share"
              onClick={() =>
                speakText(payload.sharePrompt, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'stem',
                  sourceId: 'stem-share',
                  userTriggered: true,
                })
              }
              label="Nghe câu hỏi chia sẻ"
              size="sm"
              variant="purple"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
          <p className="text-sm text-[#6B21A8] font-semibold">
            Bé hãy nói to phát hiện của mình cho Sơn Ca, cô giáo hoặc ba mẹ nghe nhé!
          </p>
          <button
            type="button"
            onClick={() => {
              playTapSound(inclusive.musicEffectsEnabled);
              setStep(4);
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#9333EA] hover:bg-[#7E22CE] text-white font-display font-bold text-lg cursor-pointer"
          >
            Sang bước Vận dụng thực tế
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Step 5: Vận dụng */}
      {step === 4 && (
        <div className="bg-[#ECFCCB]/70 border-2 border-[#A3E635] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#3F6212] font-bold">
            <Sparkles className="w-5 h-5" />
            <span>Bước 5: Vận dụng vào đời sống & Thí nghiệm thực tế cùng người lớn</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-base sm:text-lg font-bold text-[#1E293B]">{payload.applyPrompt}</p>
            <VoiceSpeakerButton
              sourceId="stem-apply"
              onClick={() =>
                speakText(`${payload.applyPrompt}. ${payload.homeExperiment}`, {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'stem',
                  sourceId: 'stem-apply',
                  userTriggered: true,
                })
              }
              label="Nghe gợi ý thực hành"
              size="sm"
              variant="emerald"
              reduceMotion={inclusive.reduceMotion}
            />
          </div>
          <div className="bg-white rounded-2xl p-4 border border-[#BEF264]">
            <p className="text-xs font-bold text-[#4D7C0F] mb-1">
              Gợi ý thí nghiệm an toàn ngoài màn hình (cùng cô hoặc ba mẹ):
            </p>
            <p className="text-sm sm:text-base font-semibold text-[#334155]">
              {payload.homeExperiment}
            </p>
          </div>
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => onComplete()}
              className="toy-btn-green inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-display font-bold text-xl cursor-pointer"
            >
              <CheckCircle2 className="w-6 h-6" />
              Hoàn thành thí nghiệm STEM!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
