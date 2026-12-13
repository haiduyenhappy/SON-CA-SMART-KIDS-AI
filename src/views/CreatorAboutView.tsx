import React, { useRef } from 'react';
import { ArrowLeft, BookOpen, Heart, ImagePlus, Sparkles, Trash2 } from 'lucide-react';
import type { BrandProfile, InclusiveSettings } from '../types/app';
import { SonCaLogo } from '../components/SonCaLogo';
import { SonCaMascot } from '../components/SonCaMascot';
import { TeacherCompanion } from '../components/TeacherCompanion';
import { BrandFooter } from '../components/BrandFooter';

interface CreatorAboutViewProps {
  brand: BrandProfile;
  inclusive: InclusiveSettings;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
  onGoHome: () => void;
  onOpenTeacherCorner: () => void;
}

export const CreatorAboutView: React.FC<CreatorAboutViewProps> = ({
  brand,
  inclusive,
  onUpdateBrand,
  onGoHome,
  onOpenTeacherCorner,
}) => {
  const portraitInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadPortrait = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBrand({ teacherPortraitDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="toy-btn-soft min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold text-[#256F67] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Về Ngôi làng khám phá
        </button>

        <button
          type="button"
          onClick={onOpenTeacherCorner}
          className="toy-btn-primary min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-display font-bold text-white cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          Mở {brand.teacherCornerName}
        </button>
      </div>

      {/* Main Story Card: Người gieo mầm tri thức */}
      <section className="toy-surface rounded-[34px] p-6 sm:p-9 space-y-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#F5C76B]/20 blur-2xl"
        />

        <div className="relative flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[#EFE7D8]">
          <SonCaLogo size="lg" customLogoDataUrl={brand.customLogoDataUrl} />
          <div className="text-center sm:text-left space-y-1">
            <p className="text-xs sm:text-sm font-bold text-[#328A80]">
              {brand.appName} · {brand.appVietnameseTitle}
            </p>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#21635B]">
              Người gieo mầm tri thức
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#B47412]">
              {brand.tagline}
            </p>
          </div>
        </div>

        {/* Portrait + Authentic Bio */}
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Portrait Slot (Honest placeholder/illustration until Cô uploads real photo) */}
          <div className="md:col-span-4 flex flex-col items-center text-center bg-[#FFF9EC] border-2 border-[#F5C76B]/55 rounded-[28px] p-5 space-y-3">
            {brand.teacherPortraitDataUrl ? (
              <img
                src={brand.teacherPortraitDataUrl}
                alt={brand.authorTitleName}
                className="w-36 h-36 sm:w-40 sm:h-40 rounded-[28px] object-cover border-4 border-white shadow-md"
              />
            ) : (
              <div className="flex flex-col items-center space-y-2">
                <TeacherCompanion brand={brand} size="lg" compact />
                <p className="text-xs font-semibold text-[#64748B] leading-relaxed">
                  Vị trí dành cho ảnh chân dung thật của cô giáo (hiện đang hiển thị hình minh họa).
                </p>
              </div>
            )}

            <div className="space-y-0.5 pt-1">
              <h2 className="font-display font-bold text-lg text-[#21635B]">
                {brand.authorTitleName}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#328A80]">
                {brand.schoolName}
              </p>
              <p className="text-xs font-semibold text-[#64748B]">
                {brand.locality}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPortrait}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => portraitInputRef.current?.click()}
                className="toy-btn-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#256F67] cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                {brand.teacherPortraitDataUrl ? 'Đổi ảnh chân dung' : 'Tải ảnh thật của cô'}
              </button>
              {brand.teacherPortraitDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ teacherPortraitDataUrl: undefined })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-[#BE123C] bg-[#FFF1F2] hover:bg-[#FFE4E6] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa ảnh
                </button>
              )}
            </div>
          </div>

          {/* Authentic Introduction Text */}
          <div className="md:col-span-8 space-y-5">
            <div className="bg-white/95 border border-[#E5DFD2] rounded-[26px] p-5 sm:p-6 space-y-4 text-sm sm:text-base font-semibold text-[#334155] leading-relaxed">
              <div className="pb-3 border-b border-[#EFE7D8] space-y-1">
                <p className="text-base sm:text-lg font-display font-bold text-[#21635B]">
                  {brand.authorTitleName} – Giáo viên {brand.schoolName}, {brand.localityInSentence}.
                </p>
                <p className="text-sm font-bold text-[#B47412]">
                  Người kiến tạo hệ sinh thái học tập {brand.appName}.
                </p>
              </div>
              <p>
                “Xuất phát từ tình yêu dành cho trẻ thơ và mong muốn mang đến những trải nghiệm giáo dục sinh động, sáng tạo, cô {brand.authorShortName} xây dựng hệ sinh thái học tập <strong className="text-[#21635B]">{brand.appName}</strong> với định hướng lấy trẻ làm trung tâm, kết hợp công nghệ số với hoạt động vui chơi, khám phá và trải nghiệm thực tiễn.
              </p>
              <p>
                Mỗi trò chơi là một cơ hội khám phá. Mỗi hoạt động là một bước tiến nhỏ. Mỗi ngày đến trường là một hành trình nuôi dưỡng niềm vui học tập và khơi mở tiềm năng của trẻ.”
              </p>
            </div>

            {/* Educational Philosophy Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-[#EAF7F5] border border-[#328A80]/25 rounded-2xl p-4 space-y-1.5">
                <span className="text-2xl" aria-hidden="true">🌱</span>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#21635B]">
                  Tôn trọng sự khác biệt
                </h3>
                <p className="text-xs font-semibold text-[#475569] leading-relaxed">
                  Mỗi em bé có tốc độ trưởng thành riêng, luôn được động viên dịu dàng và không so sánh.
                </p>
              </div>
              <div className="bg-[#FFF9EC] border border-[#F5C76B]/45 rounded-2xl p-4 space-y-1.5">
                <span className="text-2xl" aria-hidden="true">✨</span>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#8F5B0D]">
                  Khơi nguồn sáng tạo
                </h3>
                <p className="text-xs font-semibold text-[#475569] leading-relaxed">
                  Gợi mở trí tò mò khoa học, tư duy logic, nghệ thuật và trải nghiệm thực tế quanh bé.
                </p>
              </div>
              <div className="bg-[#FFF2F6] border border-[#F4B6C5]/60 rounded-2xl p-4 space-y-1.5">
                <span className="text-2xl" aria-hidden="true">💖</span>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#9D3B59]">
                  Nuôi dưỡng niềm vui học tập
                </h3>
                <p className="text-xs font-semibold text-[#475569] leading-relaxed">
                  Học bằng chơi nhẹ nhàng, gắn kết yêu thương giữa trẻ, cô giáo và gia đình mỗi ngày.
                </p>
              </div>
            </div>

            {/* Chim Sơn Ca Friendly Companion Banner */}
            <div className="bg-gradient-to-r from-[#F4F1FC] via-white to-[#EAF7F5] border border-[#B9A6E5]/45 rounded-3xl p-4">
              <SonCaMascot
                mood="doc_sach"
                message={`“${brand.philosophy}”`}
                size="sm"
                reduceMotion={inclusive.reduceMotion}
                customMascotDataUrl={brand.customMascotDataUrl}
                compact
              />
            </div>

            <div className="flex items-start gap-2.5 text-xs font-semibold text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3.5">
              <Sparkles className="w-4 h-4 text-[#328A80] shrink-0 mt-0.5" />
              <span>
                Ứng dụng là sản phẩm sáng kiến học liệu số cá nhân của {brand.authorTitleName} phục vụ hoạt động chăm sóc, giáo dục trẻ mầm non; biểu trưng trong ứng dụng được thiết kế riêng cho {brand.appName}.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Heart Message */}
      <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#256F67]">
        <Heart className="w-4 h-4 text-[#D6748E]" />
        <span>{brand.teacherCornerSubtitle}</span>
      </div>

      <BrandFooter brand={brand} />
    </div>
  );
};
