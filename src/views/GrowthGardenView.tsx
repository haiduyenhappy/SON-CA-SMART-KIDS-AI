import React from 'react';
import { Compass, Palette, Sparkles, Trash2 } from 'lucide-react';
import type { ArtworkItem, ChildProfile, InclusiveSettings } from '../types/app';
import { GENERATED_ASSETS } from '../data/worlds';
import { GARDEN_REWARD_META } from '../utils/storage';
import { SonCaMascot } from '../components/SonCaMascot';

interface GrowthGardenViewProps {
  activeChild: ChildProfile;
  artworks: ArtworkItem[];
  inclusive: InclusiveSettings;
  onGoExplore: () => void;
  onDeleteArtwork: (id: string) => void;
  onSpeakText: (text: string) => void;
}

export const GrowthGardenView: React.FC<GrowthGardenViewProps> = ({
  activeChild,
  artworks,
  inclusive,
  onGoExplore,
  onDeleteArtwork,
  onSpeakText,
}) => {
  const childArtworks = artworks.filter((a) => a.childId === activeChild.id);

  const counts = activeChild.garden.reduce<Record<string, number>>((acc, item) => {
    acc[item.kind] = (acc[item.kind] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SonCaMascot
        mood="chuc_mung"
        message={`Khu vườn của ${activeChild.name} đang xanh tươi lắm! Mỗi lần bé cố gắng khám phá hay sáng tạo tranh vẽ, khu vườn lại nở thêm một chiếc lá, bông hoa hay chú bướm xinh!`}
        onSpeak={() =>
          onSpeakText(
            `Khu vườn trưởng thành của ${activeChild.name} hiện có ${activeChild.garden.length} mầm xanh và bông hoa xinh đẹp! Cảm ơn bé đã luôn chăm chỉ khám phá!`
          )
        }
        reduceMotion={inclusive.reduceMotion}
      />

      {/* Living Growth Garden Visual Stage */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#15803D]">
              Khu vườn trưởng thành của {activeChild.name}
            </h1>
            <p className="text-sm font-semibold text-[#475569]">
              Không điểm số · Không thi đua · Chỉ có niềm vui lớn lên mỗi ngày theo cách riêng của bé
            </p>
          </div>
          <button
            type="button"
            onClick={onGoExplore}
            className="toy-btn-green min-h-[50px] inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-white font-display font-bold text-base cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-5 h-5" />
            Khám phá thêm để chăm vườn
          </button>
        </div>

        <div className="relative rounded-[32px] overflow-hidden border-[3px] border-white shadow-[0_18px_36px_-12px_rgba(22,163,74,0.28),0_6px_0_0_#BBF7D0] min-h-[340px] sm:min-h-[420px] bg-gradient-to-b from-[#E0F2FE] via-[#DCFCE7] to-[#FEF9C3]">
          <img
            src={GENERATED_ASSETS.growthGarden}
            alt="Khu vườn trưởng thành tươi xanh của bé"
            referrerPolicy="no-referrer"
            className="w-full h-[340px] sm:h-[420px] object-cover opacity-92"
          />

          {/* Overlay of every earned leaf, flower, butterfly, fruit, sunbeam, dewdrop */}
          <div className="absolute inset-0">
            {activeChild.garden.map((item) => {
              const meta = GARDEN_REWARD_META[item.kind];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onSpeakText(`${meta.label} nở ra khi bé tham gia ${item.activityTitle}!`)
                  }
                  title={`${meta.label} — ${item.activityTitle}`}
                  style={{ left: `${item.xPercent}%`, top: `${item.yPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 border-2 border-[#86EFAC] shadow-[0_6px_14px_rgba(15,23,42,0.18)] flex items-center justify-center text-2xl sm:text-3xl hover:scale-125 transition-transform cursor-pointer animate-bloom"
                >
                  {meta.emoji}
                </button>
              );
            })}
          </div>

          {activeChild.garden.length === 0 && (
            <div className="absolute inset-0 bg-white/75 flex flex-col items-center justify-center p-6 text-center">
              <span className="text-5xl mb-2">🌱</span>
              <p className="font-display font-bold text-xl text-[#15803D]">
                Mảnh vườn xinh đang chờ mầm xanh đầu tiên của bé!
              </p>
              <p className="text-sm font-semibold text-[#475569] mt-1">
                Hãy cùng Sơn Ca chơi một hoạt động bất kỳ để trồng chiếc lá đầu tiên nhé!
              </p>
            </div>
          )}
        </div>

        {/* Clean Summary Row of Garden Elements */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {(Object.keys(GARDEN_REWARD_META) as (keyof typeof GARDEN_REWARD_META)[]).map((k) => (
            <div
              key={k}
              className="toy-surface rounded-2xl p-3.5 text-center"
            >
              <div className="text-3xl mb-1">{GARDEN_REWARD_META[k].emoji}</div>
              <div className="text-lg font-display font-bold text-[#0F172A] tabular-nums">
                {counts[k] ?? 0}
              </div>
              <div className="text-xs font-semibold text-[#64748B]">
                {GARDEN_REWARD_META[k].label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Triển lãm của bé — Saved Artworks Gallery */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-6 h-6 text-[#EA580C]" />
          <h2 className="text-2xl font-display font-bold text-[#1E293B]">
            Triển lãm của bé ({childArtworks.length} tác phẩm)
          </h2>
        </div>

        {childArtworks.length === 0 ? (
          <div className="bg-[#FFF7ED] border-2 border-[#FED7AA] rounded-3xl p-6 text-center space-y-2">
            <Sparkles className="w-8 h-8 text-[#EA580C] mx-auto" />
            <p className="font-bold text-[#9A3412]">
              Triển lãm đang chờ bức tranh đầu tiên của họa sĩ nhí!
            </p>
            <p className="text-sm text-[#C2410C]">
              Bé hãy vào Thế giới 7 – Xưởng Nghệ thuật tí hon, vẽ tranh rồi bấm “Lưu tranh vào Triển lãm của bé” nhé!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {childArtworks.map((art) => (
              <div
                key={art.id}
                className="bg-white border-2 border-[#FED7AA] rounded-3xl overflow-hidden shadow-sm flex flex-col"
              >
                <img
                  src={art.dataUrl}
                  alt={art.title}
                  className="w-full h-48 object-contain bg-[#FFFDF7] p-2"
                />
                <div className="p-4 flex items-center justify-between gap-2 border-t border-[#FFEDD5]">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base text-[#1E293B] truncate">
                      {art.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#64748B]">
                      Ngày sáng tạo: {art.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteArtwork(art.id)}
                    className="w-9 h-9 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Xóa tranh"
                    title="Xóa tranh khỏi triển lãm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
