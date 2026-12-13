import React, { useMemo, useState } from 'react';
import { Award, Download, Printer, Sparkles } from 'lucide-react';
import type {
  BrandProfile,
  CertificateTemplateId,
  ChildProfile,
} from '../../types/app';
import { CERTIFICATE_TEMPLATES } from '../../config/brand';
import { SonCaLogo } from '../SonCaLogo';
import { SonCaMascot } from '../SonCaMascot';

interface DiscoveryCertificateStudioProps {
  brand: BrandProfile;
  childrenList: ChildProfile[];
  activeChild: ChildProfile;
  onSelectChild: (childId: string) => void;
}

export const DiscoveryCertificateStudio: React.FC<DiscoveryCertificateStudioProps> = ({
  brand,
  childrenList,
  activeChild,
  onSelectChild,
}) => {
  const [templateId, setTemplateId] = useState<CertificateTemplateId>('bong_hoa_kham_pha');
  const [customChildName, setCustomChildName] = useState(activeChild.name.replace(/\s*\(Mẫu\)\s*/g, ''));
  const [customNote, setCustomNote] = useState(CERTIFICATE_TEMPLATES[0].defaultNote);
  const [dateLabel, setDateLabel] = useState(() =>
    new Date().toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  );
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);

  const activeTemplate = useMemo(
    () => CERTIFICATE_TEMPLATES.find((t) => t.id === templateId) ?? CERTIFICATE_TEMPLATES[0],
    [templateId]
  );

  const handleChooseChild = (childId: string) => {
    onSelectChild(childId);
    const found = childrenList.find((c) => c.id === childId);
    if (found) {
      setCustomChildName(found.name.replace(/\s*\(Mẫu\)\s*/g, ''));
    }
  };

  const handleSelectTemplate = (id: CertificateTemplateId) => {
    setTemplateId(id);
    const found = CERTIFICATE_TEMPLATES.find((t) => t.id === id);
    if (found) {
      setCustomNote(found.defaultNote);
    }
  };

  /**
   * Xuất phiếu ghi nhận hành trình khám phá thành hình ảnh PNG độ phân giải cao (1400x980)
   * có đầy đủ biểu trưng SON CA SMART KIDS AI, Chim Sơn Ca, tên bé, lời động viên và ghi nhận của cô.
   */
  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 980;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Warm Cream Background
    const bgGrad = ctx.createLinearGradient(0, 0, 1400, 980);
    bgGrad.addColorStop(0, '#FFFDF7');
    bgGrad.addColorStop(0.5, activeTemplate.softBgHex);
    bgGrad.addColorStop(1, '#F2FAF8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1400, 980);

    // 2. Soft decorative pastel circles
    ctx.fillStyle = 'rgba(50, 138, 128, 0.08)';
    ctx.beginPath();
    ctx.arc(130, 130, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 199, 107, 0.16)';
    ctx.beginPath();
    ctx.arc(1270, 140, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 182, 197, 0.16)';
    ctx.beginPath();
    ctx.arc(1250, 860, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(185, 166, 229, 0.14)';
    ctx.beginPath();
    ctx.arc(150, 850, 130, 0, Math.PI * 2);
    ctx.fill();

    // 3. Double Rounded Decorative Frame
    const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    drawRoundRect(42, 42, 1316, 896, 44);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = activeTemplate.borderHex;
    ctx.stroke();

    drawRoundRect(68, 68, 1264, 844, 34);
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = '#328A80';
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Header Brand Identity
    ctx.textAlign = 'center';
    ctx.fillStyle = brand.colors.primary || '#328A80';
    ctx.font = 'bold 28px "Baloo 2", "Nunito", Arial, sans-serif';
    ctx.fillText(`${brand.appName}  ·  ${brand.appVietnameseTitle}`, 700, 128);

    ctx.fillStyle = '#B47412';
    ctx.font = 'bold 21px "Nunito", Arial, sans-serif';
    ctx.fillText(brand.tagline, 700, 164);

    // 5. Bespoke Vector Chim Sơn Ca Mascot Emblem (cream-yellow feathers, teal scarf, open book & star)
    ctx.save();
    ctx.translate(700, 232);
    // Soft medallion halo
    ctx.fillStyle = brand.colors.cream || '#FFF5E1';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = brand.colors.primary || '#328A80';
    ctx.stroke();

    // Left & right raised celebrating wings
    ctx.fillStyle = brand.colors.gold || '#F5C76B';
    ctx.beginPath();
    ctx.ellipse(-34, 6, 18, 10, -0.55, 0, Math.PI * 2);
    ctx.ellipse(34, 6, 18, 10, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Round body & cream belly
    ctx.fillStyle = '#FCE09B';
    ctx.beginPath();
    ctx.ellipse(0, 14, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.ellipse(0, 18, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Teal scarf (#328A80)
    ctx.fillStyle = brand.colors.primary || '#328A80';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(8, 2, 9, 18);

    // Head + golden feather crest
    ctx.fillStyle = '#FFF0C2';
    ctx.beginPath();
    ctx.arc(0, -14, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = brand.colors.gold || '#F5C76B';
    ctx.beginPath();
    ctx.ellipse(0, -39, 6, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Friendly twinkling eyes + pink cheeks + smiling beak
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-9, -16, 3.8, 0, Math.PI * 2);
    ctx.arc(9, -16, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-10.2, -17.3, 1.4, 0, Math.PI * 2);
    ctx.arc(7.8, -17.3, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = brand.colors.pink || '#F4B6C5';
    ctx.beginPath();
    ctx.ellipse(-15, -9, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -9, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-6, -9);
    ctx.lineTo(6, -9);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Flanking template emblem & golden star
    ctx.font = '56px sans-serif';
    ctx.fillText(activeTemplate.badgeEmoji, 590, 250);
    ctx.fillText('⭐', 810, 250);

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 24px "Nunito", sans-serif';
    ctx.fillText('PHIẾU GHI NHẬN HÀNH TRÌNH KHÁM PHÁ', 700, 326);

    ctx.fillStyle = activeTemplate.accentHex;
    ctx.font = 'bold 56px "Baloo 2", "Nunito", Arial, sans-serif';
    ctx.fillText(activeTemplate.title.toUpperCase(), 700, 396);

    // 6. Child Name Ribbon
    drawRoundRect(310, 430, 780, 114, 32);
    ctx.fillStyle = '#FFF5E1';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F5C76B';
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 22px "Nunito", Arial, sans-serif';
    ctx.fillText('Thân tặng bạn nhỏ đáng yêu', 700, 466);

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 46px "Baloo 2", "Nunito", Arial, sans-serif';
    ctx.fillText(customChildName.trim() || 'Bé Yêu', 700, 522);

    // 7. Encouraging Effort Note (Wrapped neatly)
    ctx.fillStyle = '#334155';
    ctx.font = '600 28px "Nunito", sans-serif';
    const words = (customNote.trim() || activeTemplate.defaultNote).split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const test = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(test).width > 980 && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) lines.push(currentLine);

    let yCursor = 605;
    for (const line of lines.slice(0, 4)) {
      ctx.fillText(line, 700, yCursor);
      yCursor += 42;
    }

    // 8. Footer Companion Credit & School Attribution
    ctx.strokeStyle = '#E5DFD2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(150, 775);
    ctx.lineTo(1250, 775);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 22px "Nunito", sans-serif';
    ctx.fillText(`Ngày ghi nhận: ${dateLabel}`, 150, 822);
    ctx.fillText(`Khu vườn trưởng thành: ${activeChild.garden.length} mầm xanh`, 150, 858);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#21635B';
    ctx.font = 'bold 26px "Baloo 2", "Nunito", Arial, sans-serif';
    ctx.fillText(`Người đồng hành: ${brand.authorTitleName}`, 1250, 822);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 21px "Nunito", Arial, sans-serif';
    ctx.fillText(`${brand.schoolName} · ${brand.locality}`, 1250, 858);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    const safeSlug = (customChildName || 'be-yeu')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-');
    link.download = `phieu-ghi-nhan-${templateId}-${safeSlug}.png`;
    link.click();
    setDownloadStatus('Đã lưu phiếu ghi nhận thành ảnh PNG về máy!');
    window.setTimeout(() => setDownloadStatus(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Intro & Controls (hidden when printing) */}
      <div className="bg-white/95 border border-[#E5DFD2] rounded-[28px] p-5 sm:p-6 space-y-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#21635B] flex items-center gap-2">
              <Award className="w-6 h-6 text-[#D4952E]" />
              Phiếu ghi nhận hành trình khám phá của bé
            </h2>
            <p className="text-sm font-semibold text-[#64748B] mt-0.5">
              Động viên sự cố gắng và niềm vui khám phá của từng bé · Trân trọng sự tiến bộ riêng của mỗi trẻ.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="toy-btn-primary min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-white font-display font-bold text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Lưu ảnh phiếu (PNG)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="toy-btn-warm min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-[#6E450A] font-display font-bold text-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              In phiếu tặng bé
            </button>
          </div>
        </div>

        {downloadStatus && (
          <div className="bg-[#EAF7F5] border border-[#328A80]/30 text-[#21635B] rounded-2xl px-4 py-2.5 text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {downloadStatus}
          </div>
        )}

        {/* 6 Certificate Template Selector */}
        <div>
          <label className="block text-xs font-bold text-[#64748B] mb-2">
            Chọn mẫu phiếu ghi nhận (6 mẫu thân thiện):
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CERTIFICATE_TEMPLATES.map((tpl) => {
              const selected = tpl.id === templateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`text-left p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#EAF7F5] border-[#328A80] shadow-sm'
                      : 'bg-[#FFFDF9] border-[#E5DFD2] hover:border-[#F5C76B]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{tpl.badgeEmoji}</span>
                    <span className="font-display font-bold text-sm text-[#1E293B]">
                      {tpl.title}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#64748B] mt-1 line-clamp-2">
                    {tpl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Customization Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Chọn bé trong lớp
            </label>
            <select
              value={activeChild.id}
              onChange={(e) => handleChooseChild(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm text-[#1E293B]"
            >
              {childrenList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.avatarEmoji} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Tên bé hiển thị trên phiếu
            </label>
            <input
              type="text"
              value={customChildName}
              onChange={(e) => setCustomChildName(e.target.value)}
              placeholder="Ví dụ: Bé Minh Anh"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm text-[#1E293B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] mb-1">
              Ngày ghi nhận
            </label>
            <input
              type="text"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl border-2 border-[#E5DFD2] bg-white font-bold text-sm text-[#1E293B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#475569] mb-1">
            Lời động viên sự cố gắng của bé
          </label>
          <textarea
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-[#E5DFD2] bg-white font-semibold text-sm text-[#1E293B]"
          />
        </div>
      </div>

      {/* Live Printable Discovery Certificate Preview */}
      <div
        className="print-clean rounded-[36px] p-6 sm:p-10 relative overflow-hidden shadow-xl border-[5px]"
        style={{
          backgroundColor: activeTemplate.softBgHex,
          borderColor: activeTemplate.borderHex,
        }}
      >
        <div className="border-2 border-dashed border-[#328A80]/45 rounded-[28px] bg-white/90 p-6 sm:p-10 text-center space-y-5 relative">
          {/* Top Brand Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-4 border-b border-[#EFE7D8]">
            <div className="flex items-center gap-3">
              <SonCaLogo size="sm" customLogoDataUrl={brand.customLogoDataUrl} />
              <div className="text-left">
                <p className="font-display font-bold text-sm sm:text-base text-[#21635B]">
                  {brand.appName}
                </p>
                <p className="text-xs font-bold text-[#328A80]">
                  {brand.tagline}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#64748B]">
              Ngày {dateLabel}
            </span>
          </div>

          {/* Center Mascot + Template Title */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-4">
              <span className="text-4xl sm:text-5xl" aria-hidden="true">
                {activeTemplate.badgeEmoji}
              </span>
              <SonCaMascot
                mood="chuc_mung"
                size="md"
                customMascotDataUrl={brand.customMascotDataUrl}
                avatarOnly
              />
              <span className="text-4xl sm:text-5xl" aria-hidden="true">
                ⭐
              </span>
            </div>

            <p className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#64748B]">
              Phiếu ghi nhận hành trình khám phá
            </p>
            <h3
              className="text-2xl sm:text-4xl font-display font-bold"
              style={{ color: activeTemplate.accentHex }}
            >
              {activeTemplate.title}
            </h3>
          </div>

          {/* Child Name Plaque */}
          <div className="max-w-lg mx-auto bg-[#FFF5E1] border-2 border-[#F5C76B] rounded-3xl px-6 py-4 space-y-1">
            <p className="text-xs font-bold text-[#8F5B0D]">
              Thân tặng bạn nhỏ đáng yêu
            </p>
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#1E293B]">
              {customChildName.trim() || 'Bé Yêu'}
            </p>
          </div>

          {/* Encouraging Effort Note */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg font-bold text-[#334155] leading-relaxed">
            “{customNote.trim() || activeTemplate.defaultNote}”
          </p>

          {/* Footer Attribution */}
          <div className="pt-5 border-t border-[#EFE7D8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[#475569]">
            <div className="text-center sm:text-left">
              <p className="font-bold text-[#328A80]">
                Khu vườn trưởng thành: {activeChild.garden.length} mầm xanh đã gieo
              </p>
              <p className="text-xs text-[#64748B]">{brand.philosophy}</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="font-display font-bold text-base text-[#21635B]">
                Người đồng hành: {brand.authorTitleName}
              </p>
              <p className="text-xs font-bold text-[#475569]">
                {brand.schoolName} · {brand.locality}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
