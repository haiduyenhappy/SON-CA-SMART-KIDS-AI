import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Mic,
  Palette,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { BrandProfile, InclusiveSettings } from '../../types/app';
import { DEFAULT_BRAND_PROFILE } from '../../config/brand';
import { SonCaLogo } from '../SonCaLogo';
import { TeacherCompanion } from '../TeacherCompanion';
import { speakText } from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface TeacherBrandManagerProps {
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
  onResetBrand: () => void;
}

export const TeacherBrandManager: React.FC<TeacherBrandManagerProps> = ({
  brand,
  inclusive,
  onUpdateBrand,
  onResetBrand,
}) => {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const portraitInputRef = useRef<HTMLInputElement | null>(null);
  const greetAudioRef = useRef<HTMLInputElement | null>(null);
  const instAudioRef = useRef<HTMLInputElement | null>(null);
  const encAudioRef = useRef<HTMLInputElement | null>(null);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleFileAsDataUrl = (
    file: File | undefined,
    field: keyof BrandProfile,
    successMsg: string
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBrand({ [field]: reader.result } as Partial<BrandProfile>);
        flashNotice(successMsg);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-[#E5DFD2] rounded-[28px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#21635B] flex items-center gap-2">
              <Palette className="w-6 h-6 text-[#328A80]" />
              Cấu hình thương hiệu & Cô Nhung đồng hành
            </h2>
            <p className="text-sm font-semibold text-[#64748B] mt-0.5">
              Mọi thay đổi về tên ứng dụng, tác giả, trường học, ảnh chân dung, biểu trưng hoặc giọng đọc của cô sẽ tự động đồng bộ toàn hệ thống.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetBrand();
              flashNotice('Đã khôi phục thông tin thương hiệu mặc định của SON CA SMART KIDS AI.');
            }}
            className="toy-btn-soft min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-[#475569] cursor-pointer self-start"
          >
            <RotateCcw className="w-4 h-4" />
            Khôi phục mặc định
          </button>
        </div>

        {savedNotice && (
          <div className="bg-[#EAF7F5] border border-[#328A80]/30 text-[#21635B] rounded-2xl px-4 py-2.5 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Section A: Visual Identity (Logo + Mascot + Teacher Portrait) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Logo Upload */}
          <div className="bg-[#FFF9EC] border border-[#F5C76B]/50 rounded-3xl p-4 space-y-3">
            <p className="text-sm font-display font-bold text-[#21635B]">
              Biểu trưng ứng dụng (Logo SVG)
            </p>
            <div className="flex items-center gap-3">
              <SonCaLogo size="md" customLogoDataUrl={brand.customLogoDataUrl} />
              <p className="text-xs font-semibold text-[#64748B]">
                Kết hợp Chim Sơn Ca, cuốn sách mở, ngôi sao và mầm cây trên nền trong suốt.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleFileAsDataUrl(
                    e.target.files?.[0],
                    'customLogoDataUrl',
                    'Đã cập nhật biểu trưng ứng dụng!'
                  );
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="toy-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#256F67] cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Tải logo riêng
              </button>
              {brand.customLogoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ customLogoDataUrl: undefined })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#BE123C] bg-[#FFF1F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Dùng SVG mặc định
                </button>
              )}
            </div>
          </div>

          {/* Mascot Upload */}
          <div className="bg-[#F6F3FF] border border-[#B9A6E5]/50 rounded-3xl p-4 space-y-3">
            <p className="text-sm font-display font-bold text-[#4C3985]">
              Linh vật Chim Sơn Ca thông thái
            </p>
            <div className="flex items-center gap-3">
              {brand.customMascotDataUrl ? (
                <img
                  src={brand.customMascotDataUrl}
                  alt="Hình ảnh linh vật Chim Sơn Ca"
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-white border border-[#B9A6E5]/40 flex items-center justify-center text-2xl shrink-0">
                  🐦
                </div>
              )}
              <p className="text-xs font-semibold text-[#64748B]">
                Mặc định dùng Chim Sơn Ca 3D có đủ 11 trạng thái biểu cảm & chuyển động.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="toy-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#4C3985] cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                Tải hình linh vật riêng
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleFileAsDataUrl(
                      e.target.files?.[0],
                      'customMascotDataUrl',
                      'Đã cập nhật hình ảnh linh vật!'
                    );
                    e.target.value = '';
                  }}
                />
              </label>
              {brand.customMascotDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ customMascotDataUrl: undefined })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#BE123C] bg-[#FFF1F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Dùng Chim Sơn Ca 3D
                </button>
              )}
            </div>
          </div>

          {/* Teacher Real Portrait Upload */}
          <div className="bg-[#EAF7F5] border border-[#328A80]/30 rounded-3xl p-4 space-y-3">
            <p className="text-sm font-display font-bold text-[#21635B]">
              Ảnh chân dung cô giáo đồng hành
            </p>
            <div className="flex items-center gap-3">
              <TeacherCompanion brand={brand} size="sm" compact />
            </div>
            <p className="text-xs font-semibold text-[#64748B]">
              Khi chưa tải ảnh thật, ứng dụng hiển thị hình minh họa cô giáo và ghi rõ chú thích.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleFileAsDataUrl(
                    e.target.files?.[0],
                    'teacherPortraitDataUrl',
                    'Đã cập nhật ảnh chân dung cô giáo!'
                  );
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => portraitInputRef.current?.click()}
                className="toy-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#256F67] cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Tải ảnh chân dung của cô
              </button>
              {brand.teacherPortraitDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ teacherPortraitDataUrl: undefined })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#BE123C] bg-[#FFF1F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Dùng hình minh họa
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Section B: Teacher Recorded Voice Files (Greeting, Instruction, Encouragement) */}
        <div className="bg-[#F6F3FF] border border-[#B9A6E5]/50 rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-[#6D54B5]" />
            <h3 className="font-display font-bold text-base text-[#4C3985]">
              Giọng đọc ghi âm của cô giáo (tùy chọn)
            </h3>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#475569]">
            Cô có thể tải lên tệp ghi âm thật của mình (.mp3, .wav, .m4a) cho lời chào, lời hướng dẫn và lời động viên. Nếu chưa tải tệp ghi âm, hệ thống dùng giọng đọc chuẩn mặc định (không phải giọng nói thật của cô).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                label: 'Lời chào mở đầu',
                field: 'teacherGreetingAudioUrl' as const,
                ref: greetAudioRef,
                sampleText: brand.greetingSpeech,
                tone: 'greeting' as const,
              },
              {
                label: 'Lời hướng dẫn nhẹ nhàng',
                field: 'teacherInstructionAudioUrl' as const,
                ref: instAudioRef,
                sampleText: 'Bé hãy quan sát thật kỹ bức tranh và chọn đáp án đúng cùng cô nhé!',
                tone: 'instruction' as const,
              },
              {
                label: 'Lời động viên & chúc mừng',
                field: 'teacherEncouragementAudioUrl' as const,
                ref: encAudioRef,
                sampleText: 'Hoan hô bé! Cô Nhung và Sơn Ca rất vui khi thấy bé chăm chỉ khám phá!',
                tone: 'encouragement' as const,
              },
            ].map((item) => {
              const audioUrl = brand[item.field];
              return (
                <div
                  key={item.field}
                  className="bg-white rounded-2xl p-3.5 border border-[#E5DFD2] space-y-2.5"
                >
                  <p className="text-xs font-bold text-[#1E293B]">{item.label}</p>
                  <p className="text-[11px] font-semibold text-[#64748B]">
                    {audioUrl
                      ? 'Đã gắn tệp giọng đọc của cô'
                      : 'Đang dùng giọng đọc mặc định (chưa có giọng thu sẵn)'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <input
                      ref={item.ref}
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        handleFileAsDataUrl(
                          e.target.files?.[0],
                          item.field,
                          `Đã lưu tệp âm thanh cho "${item.label}"!`
                        );
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => item.ref.current?.click()}
                      className="px-2.5 py-1.5 rounded-xl bg-[#EAF7F5] text-[#21635B] text-xs font-bold cursor-pointer"
                    >
                      Tải âm thanh
                    </button>
                    <VoiceSpeakerButton
                      sourceId={`brand-sample-${item.field}`}
                      onClick={() =>
                        speakText(item.sampleText, {
                          enabled: true,
                          forcePlay: true,
                          rate: inclusive.speechRate,
                          volume: inclusive.voiceVolume,
                          tone: item.tone,
                          customAudioDataUrl: audioUrl,
                          sourceId: `brand-sample-${item.field}`,
                          userTriggered: true,
                        })
                      }
                      label="Nghe thử lời cô"
                      size="sm"
                      variant="warm"
                      reduceMotion={inclusive.reduceMotion}
                    />
                    {audioUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateBrand({ [item.field]: undefined })}
                        className="px-2.5 py-1.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] text-xs font-bold cursor-pointer"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section C: Editable Brand Information Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Tên ứng dụng
            </label>
            <input
              type="text"
              value={brand.appName}
              onChange={(e) => onUpdateBrand({ appName: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Tên tiếng Việt
            </label>
            <input
              type="text"
              value={brand.appVietnameseTitle}
              onChange={(e) => onUpdateBrand({ appVietnameseTitle: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Thông điệp thương hiệu
            </label>
            <input
              type="text"
              value={brand.tagline}
              onChange={(e) => onUpdateBrand({ tagline: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Năm phát triển
            </label>
            <input
              type="text"
              value={brand.year}
              onChange={(e) => onUpdateBrand({ year: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Người kiến tạo và thiết kế sư phạm
            </label>
            <input
              type="text"
              value={brand.authorTitleName}
              onChange={(e) =>
                onUpdateBrand({
                  authorTitleName: e.target.value,
                  authorShortName: e.target.value.replace(/^Cô\s+/i, ''),
                })
              }
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Đơn vị công tác
            </label>
            <input
              type="text"
              value={brand.schoolName}
              onChange={(e) => onUpdateBrand({ schoolName: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Địa phương
            </label>
            <input
              type="text"
              value={brand.locality}
              onChange={(e) =>
                onUpdateBrand({
                  locality: e.target.value,
                  localityInSentence: e.target.value.replace(/^Phường\s+/, 'phường '),
                })
              }
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Triết lý giáo dục
            </label>
            <input
              type="text"
              value={brand.philosophy}
              onChange={(e) => onUpdateBrand({ philosophy: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Lời chào mở đầu của Chim Sơn Ca
            </label>
            <textarea
              rows={2}
              value={brand.greetingSpeech}
              onChange={(e) => onUpdateBrand({ greetingSpeech: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm"
            />
          </div>
        </div>

        {/* Interactive Palette Swatches (Live Synced Across Whole App) */}
        <div className="pt-3 border-t border-[#EFE7D8] space-y-2.5">
          <p className="text-xs font-bold text-[#64748B]">
            Bảng màu thương hiệu {DEFAULT_BRAND_PROFILE.appName} (chạm ô màu để tùy chỉnh đồng bộ toàn ứng dụng):
          </p>
          <div className="flex flex-wrap gap-2.5">
            {(
              [
                { key: 'primary', name: 'Xanh Sơn Ca' },
                { key: 'gold', name: 'Vàng tri thức' },
                { key: 'cream', name: 'Kem ấm áp' },
                { key: 'pink', name: 'Hồng yêu thương' },
                { key: 'purple', name: 'Tím sáng tạo' },
              ] as const
            ).map((swatch) => (
              <label
                key={swatch.key}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#E5DFD2] text-xs font-bold text-[#334155] cursor-pointer hover:border-[#328A80]"
              >
                <input
                  type="color"
                  value={brand.colors[swatch.key]}
                  onChange={(e) =>
                    onUpdateBrand({
                      colors: {
                        ...brand.colors,
                        [swatch.key]: e.target.value,
                      },
                    })
                  }
                  className="w-5 h-5 rounded-md border-0 bg-transparent cursor-pointer p-0"
                  aria-label={`Chọn màu ${swatch.name}`}
                />
                <span>{swatch.name}</span>
                <span className="font-mono text-[11px] text-[#64748B] uppercase">
                  {brand.colors[swatch.key]}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
