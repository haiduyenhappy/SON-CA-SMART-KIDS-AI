import React, { useMemo, useState } from 'react';
import type { InclusiveSettings, SortClassifyPayload, SortItem } from '../../types/app';
import {
  ENCOURAGEMENT_PHRASES,
  pickRandom,
  playDragPickSound,
  playDropPlaceSound,
  playGentleTryAgain,
  playPatternCompleteSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface SortClassifyGameProps {
  payload: SortClassifyPayload;
  hintActive: boolean;
  inclusive: InclusiveSettings;
  onAttempt: () => void;
  onGentleMistake: (msg: string) => void;
  onComplete: () => void;
}

export const SortClassifyGame: React.FC<SortClassifyGameProps> = ({
  payload,
  hintActive,
  inclusive,
  onAttempt,
  onGentleMistake,
  onComplete,
}) => {
  const shuffledItems = useMemo(() => {
    const arr = [...payload.items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [payload]);

  const [placedMap, setPlacedMap] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const [dragOverBucketId, setDragOverBucketId] = useState<string | null>(null);
  const [sparkleBucketId, setSparkleBucketId] = useState<string | null>(null);
  const [wiggleBucketId, setWiggleBucketId] = useState<string | null>(null);

  const remaining = shuffledItems.filter((item) => !placedMap[item.id]);

  const tryPlaceItem = (item: SortItem, bucketId: string) => {
    onAttempt();
    setDragOverBucketId(null);

    if (item.bucketId === bucketId) {
      const next = { ...placedMap, [item.id]: bucketId };
      setPlacedMap(next);
      setSelectedItemId(null);
      setDragItemId(null);
      setSparkleBucketId(bucketId);
      setTimeout(() => setSparkleBucketId((cur) => (cur === bucketId ? null : cur)), 850);

      if (Object.keys(next).length === payload.items.length) {
        playPatternCompleteSound(inclusive.musicEffectsEnabled);
        setTimeout(() => onComplete(), 580);
      } else {
        playDropPlaceSound(inclusive.musicEffectsEnabled);
      }
    } else {
      playGentleTryAgain(inclusive.musicEffectsEnabled);
      setSelectedItemId(null);
      setDragItemId(null);
      setWiggleBucketId(bucketId);
      setTimeout(() => setWiggleBucketId((cur) => (cur === bucketId ? null : cur)), 400);
      onGentleMistake(pickRandom(ENCOURAGEMENT_PHRASES));
    }
  };

  const handleBucketClick = (bucketId: string) => {
    const activeId = selectedItemId ?? dragItemId;
    if (!activeId) {
      onGentleMistake('Bé chạm chọn một món đồ ở trên trước rồi chạm vào chiếc giỏ phù hợp nhé!');
      return;
    }
    const item = payload.items.find((i) => i.id === activeId);
    if (item) tryPlaceItem(item, bucketId);
  };

  const hintItem = hintActive ? remaining[0] : undefined;

  const sortGuideText =
    'Bé có thể kéo thả hoặc chạm vào món đồ rồi chạm vào chiếc giỏ phù hợp nhé!';

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm sm:text-base font-bold text-[#475569]">
          Bé có thể <strong>kéo thả</strong> hoặc <strong>chạm vào món đồ rồi chạm vào chiếc giỏ</strong> phù hợp nhé!
        </p>
        <VoiceSpeakerButton
          sourceId="sort-classify-guide"
          onClick={() =>
            speakText(sortGuideText, {
              enabled: inclusive.soundEnabled,
              rate: inclusive.speechRate,
              volume: inclusive.voiceVolume,
              tone: 'instruction',
              sourceId: 'sort-classify-guide',
              userTriggered: true,
            })
          }
          label="Nghe hướng dẫn"
          size="sm"
          variant="soft"
          reduceMotion={inclusive.reduceMotion}
        />
      </div>

      {/* Remaining Items Tray */}
      <div className="bg-white border-2 border-[#E2E8F0] rounded-3xl p-5 min-h-[120px] flex flex-wrap items-center justify-center gap-3">
        {remaining.length === 0 ? (
          <span className="font-display font-bold text-[#15803D] text-xl animate-bloom">
            Tuyệt vời! Tất cả đồ vật đều đã vào đúng giỏ rồi!
          </span>
        ) : (
          remaining.map((item) => {
            const isSelected = selectedItemId === item.id;
            const isHintTarget = hintItem?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                draggable
                onDragStart={() => {
                  playDragPickSound(inclusive.musicEffectsEnabled);
                  setDragItemId(item.id);
                  setSelectedItemId(item.id);
                }}
                onDragEnd={() => {
                  setDragOverBucketId(null);
                }}
                onClick={() => {
                  playDragPickSound(inclusive.musicEffectsEnabled);
                  setSelectedItemId(isSelected ? null : item.id);
                }}
                className={`rounded-2xl px-4 py-3 border-3 transition-all flex flex-col items-center gap-1 min-w-[106px] cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-[#E0F2FE] border-[#0284C7] scale-105 -translate-y-1 ring-4 ring-[#7DD3FC]/60 shadow-md'
                    : isHintTarget
                    ? 'bg-[#FEF9C3] border-[#EAB308] ring-4 ring-[#FDE047]/60'
                    : 'bg-[#FFFDF7] border-[#CBD5E1] hover:border-[#38BDF8] hover:-translate-y-0.5 shadow-xs'
                }`}
              >
                <span className={inclusive.largeVisuals ? 'text-5xl' : 'text-4xl'}>{item.emoji}</span>
                {!inclusive.iconPriorityMode && (
                  <span className="text-sm font-bold text-[#1E293B]">{item.label}</span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Drop / Tap Buckets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {payload.buckets.map((bucket) => {
          const itemsInBucket = payload.items.filter((i) => placedMap[i.id] === bucket.id);
          const isDragOver = dragOverBucketId === bucket.id;
          const isSparkling = sparkleBucketId === bucket.id;
          const isWiggling = wiggleBucketId === bucket.id;
          const isHintBucket =
            (hintItem && hintItem.bucketId === bucket.id) ||
            (hintActive &&
              selectedItemId &&
              payload.items.find((i) => i.id === selectedItemId)?.bucketId === bucket.id);

          return (
            <div
              key={bucket.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverBucketId !== bucket.id) setDragOverBucketId(bucket.id);
              }}
              onDragLeave={() => {
                if (dragOverBucketId === bucket.id) setDragOverBucketId(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragItemId) {
                  const found = payload.items.find((i) => i.id === dragItemId);
                  if (found) tryPlaceItem(found, bucket.id);
                }
              }}
              onClick={() => handleBucketClick(bucket.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleBucketClick(bucket.id);
              }}
              className={`relative rounded-3xl p-5 border-3 min-h-[170px] transition-all cursor-pointer flex flex-col justify-between ${
                bucket.colorClass
              } ${
                isDragOver
                  ? 'ring-4 ring-[#38BDF8] scale-[1.03] shadow-lg'
                  : isSparkling
                  ? 'animate-gentle-pop shadow-md'
                  : isWiggling
                  ? 'animate-gentle-wiggle'
                  : isHintBucket
                  ? 'ring-4 ring-[#FDE047] scale-[1.02]'
                  : selectedItemId
                  ? 'hover:scale-[1.02] shadow-md'
                  : 'shadow-xs'
              }`}
            >
              {isSparkling && !inclusive.reduceMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 text-2xl animate-sparkle-up"
                >
                  ✨
                </span>
              )}

              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="text-3xl">{bucket.emoji}</span>
                <span className="font-display font-bold text-lg sm:text-xl text-[#1E293B]">
                  {bucket.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 bg-white/75 rounded-2xl p-3 min-h-[76px]">
                {itemsInBucket.length === 0 ? (
                  <span className="text-xs sm:text-sm font-semibold text-[#64748B]">
                    {selectedItemId ? 'Chạm vào đây để đặt vào giỏ!' : 'Kéo hoặc chạm chọn đồ để xếp vào đây'}
                  </span>
                ) : (
                  itemsInBucket.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col items-center bg-white rounded-xl px-3 py-1.5 shadow-xs animate-bloom"
                    >
                      <span className="text-3xl">{item.emoji}</span>
                      <span className="text-xs font-bold text-[#334155]">{item.label}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
