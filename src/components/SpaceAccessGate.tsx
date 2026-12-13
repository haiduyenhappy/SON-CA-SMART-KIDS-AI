import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  KeyRound,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { BrandProfile, ChildProfile } from '../types/app';
import { AGE_LABELS } from '../utils/storage';
import { SonCaLogo } from './SonCaLogo';
import { SonCaMascot } from './SonCaMascot';
import { BrandFooter } from './BrandFooter';

interface SpaceAccessGateProps {
  targetSpace: 'child' | 'teacher' | 'family';
  brand: BrandProfile;
  authUser: User | null;
  authLoading: boolean;
  /** Children the signed-in adult is authorized to open for child-device session */
  authorizedChildren: ChildProfile[];
  /** Local pairing codes created in this browser when testing offline */
  localPairingChildLookup: (code: string) => ChildProfile | null;
  onSignInGoogle: (role: 'teacher' | 'parent') => Promise<void>;
  onRedeemPairingCode: (
    code: string,
    relationship: string
  ) => Promise<{ ok: boolean; error?: string; childId?: string }>;
  onEnterChildLinked: (childId: string) => void;
  onEnterChildGuest: () => void;
  onEnterTeacherOfflineLocal: () => void;
  onEnterFamilyLocalChild: (childId: string) => void;
  onBackWelcome: () => void;
  onOpenAbout: () => void;
}

export const SpaceAccessGate: React.FC<SpaceAccessGateProps> = ({
  targetSpace,
  brand,
  authUser,
  authLoading,
  authorizedChildren,
  localPairingChildLookup,
  onSignInGoogle,
  onRedeemPairingCode,
  onEnterChildLinked,
  onEnterChildGuest,
  onEnterTeacherOfflineLocal,
  onEnterFamilyLocalChild,
  onBackWelcome,
  onOpenAbout,
}) => {
  const [pairingCode, setPairingCode] = useState('');
  const [relationship, setRelationship] = useState('Ba / Mẹ của bé');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleLogin = async (role: 'teacher' | 'parent') => {
    setErrorMsg('');
    setBusy(true);
    try {
      await onSignInGoogle(role);
    } catch {
      setErrorMsg('Chưa hoàn tất đăng nhập Google. Vui lòng thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };

  const handleChildCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const normalized = pairingCode.trim().toUpperCase();
    if (normalized.length < 6) {
      setErrorMsg('Mã kết nối gồm ít nhất 6 ký tự chữ và số do cô giáo cấp.');
      return;
    }

    // Check local pairing code first (same-device instant link)
    const localChild = localPairingChildLookup(normalized);
    if (localChild) {
      onEnterChildLinked(localChild.id);
      return;
    }

    if (!authUser) {
      setErrorMsg(
        'Để kết nối hồ sơ của bé từ thiết bị khác, người lớn vui lòng đăng nhập Google trước rồi nhập mã kết nối nhé.'
      );
      return;
    }

    setBusy(true);
    const res = await onRedeemPairingCode(normalized, 'Thiết bị học của bé');
    setBusy(false);
    if (res.ok && res.childId) {
      onEnterChildLinked(res.childId);
    } else {
      setErrorMsg(res.error ?? 'Mã kết nối chưa đúng hoặc đã hết hạn.');
    }
  };

  const handleFamilyCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const normalized = pairingCode.trim().toUpperCase();
    if (normalized.length < 6) {
      setErrorMsg('Vui lòng nhập mã kết nối riêng gồm ít nhất 6 ký tự do cô giáo gửi.');
      return;
    }

    // Allow instant local redemption if testing on the same device without cloud login
    if (!authUser) {
      const localChild = localPairingChildLookup(normalized);
      if (localChild) {
        onEnterFamilyLocalChild(localChild.id);
        return;
      }
      setErrorMsg(
        'Gia đình vui lòng đăng nhập Google trước để kết nối an toàn từ xa bằng mã cô giáo gửi nhé.'
      );
      return;
    }

    setBusy(true);
    const res = await onRedeemPairingCode(normalized, relationship);
    setBusy(false);
    if (!res.ok) {
      // Fallback check for same-device local code
      const localChild = localPairingChildLookup(normalized);
      if (localChild) {
        onEnterFamilyLocalChild(localChild.id);
        return;
      }
      setErrorMsg(res.error ?? 'Mã kết nối chưa hợp lệ hoặc đã được cô thu hồi.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E5F3FF]/45 via-[#FFFDF8] to-[#FFF5E1]/70 py-5 px-4 sm:px-6 lg:px-8 flex flex-col justify-between">
      <div className="max-w-3xl w-full mx-auto space-y-5 flex-1 flex flex-col justify-between">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackWelcome}
            className="toy-btn-soft inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-display font-bold text-[#206B60] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay về màn hình chính
          </button>
          <div className="flex items-center gap-2">
            <SonCaLogo size="sm" customLogoDataUrl={brand.customLogoDataUrl} />
            <span className="font-display font-bold text-sm sm:text-base text-[#206B60]">
              {brand.appName}
            </span>
          </div>
        </div>

        {/* CHILD SPACE ACCESS GATE */}
        {targetSpace === 'child' && (
          <div className="bg-white/95 backdrop-blur-md rounded-[32px] border-2 border-[#B9E2FA] p-6 sm:p-8 shadow-[0_20px_42px_-20px_rgba(32,107,96,0.2)] space-y-6 my-auto">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <SonCaMascot
                mood="chao"
                size="md"
                avatarOnly
                customMascotDataUrl={brand.customMascotDataUrl}
              />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0E5E8A]">
                  BÉ CÙNG KHÁM PHÁ
                </p>
                <h1 className="font-display font-bold text-2xl text-[#1E293B]">
                  Mở không gian học vui cho bé
                </h1>
                <p className="text-sm font-semibold text-[#475569]">
                  Để bảo vệ quyền riêng tư, người lớn kết nối đúng hồ sơ của bé hoặc cho bé trải nghiệm tự do ở chế độ khách nhé.
                </p>
              </div>
            </div>

            {/* If adult is already authorized on this device, allow picking ONLY their authorized children */}
            {authorizedChildren.length > 0 && (
              <div className="bg-[#F0F9FF] rounded-2xl border border-[#BAE6FD] p-5 space-y-3">
                <p className="font-display font-bold text-sm text-[#0369A1] flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Chọn bé đã được người lớn kết nối trên thiết bị này
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {authorizedChildren.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => onEnterChildLinked(child.id)}
                      className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border-2 border-[#BAE6FD] hover:border-[#0284C7] hover:bg-[#F8FDFF] text-left transition-all cursor-pointer"
                    >
                      <span className="w-12 h-12 rounded-2xl bg-[#E0F2FE] flex items-center justify-center text-2xl shrink-0">
                        {child.avatarEmoji}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-base text-[#1E293B] truncate">
                          {child.name}
                        </p>
                        <p className="text-xs font-semibold text-[#475569]">
                          {AGE_LABELS[child.ageGroup]}
                          {child.className ? ` · ${child.className}` : ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Enter Pairing Code */}
            <form
              onSubmit={handleChildCodeSubmit}
              className="bg-[#FFFDF8] rounded-2xl border border-[#E5DFD2] p-5 space-y-3"
            >
              <label className="font-display font-bold text-sm text-[#1E293B] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#0284C7]" />
                Kết nối hồ sơ bé bằng mã của cô giáo
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={pairingCode}
                  onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: SC8K4M9Q"
                  className="flex-1 px-4 py-3 rounded-2xl border-2 border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none font-display font-bold tracking-widest uppercase text-base"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Đang kiểm tra...' : 'Mở hồ sơ của bé'}
                </button>
              </div>
              {!authUser && (
                <button
                  type="button"
                  onClick={() => handleGoogleLogin('parent')}
                  disabled={busy || authLoading}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#0369A1] hover:underline cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Người lớn đăng nhập Google để đồng bộ hồ sơ bé từ thiết bị khác
                </button>
              )}
            </form>

            {errorMsg && (
              <p className="text-sm font-bold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-2xl px-4 py-3">
                {errorMsg}
              </p>
            )}

            {/* Guest Mode */}
            <div className="pt-2 border-t border-[#EFE7D8] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="font-display font-bold text-sm text-[#1E293B]">
                  Chưa có mã kết nối?
                </p>
                <p className="text-xs font-semibold text-[#64748B]">
                  Bé vẫn có thể trải nghiệm toàn bộ 12 thế giới ở Chế độ khách (không lưu vào hồ sơ của bạn khác).
                </p>
              </div>
              <button
                type="button"
                onClick={onEnterChildGuest}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-sm cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                Vào Chế độ khách ngay
              </button>
            </div>
          </div>
        )}

        {/* TEACHER SPACE ACCESS GATE */}
        {targetSpace === 'teacher' && (
          <div className="bg-white/95 backdrop-blur-md rounded-[32px] border-2 border-[#A7DBD4] p-6 sm:p-8 shadow-[0_20px_42px_-20px_rgba(32,107,96,0.2)] space-y-6 my-auto">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <SonCaMascot
                mood="doc_sach"
                size="md"
                avatarOnly
                customMascotDataUrl={brand.customMascotDataUrl}
              />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#206B60]">
                  GÓC HỌC LIỆU CỦA CÔ NHUNG
                </p>
                <h1 className="font-display font-bold text-2xl text-[#1E293B]">
                  Đăng nhập không gian sư phạm của cô
                </h1>
                <p className="text-sm font-semibold text-[#475569]">
                  Đăng nhập bằng tài khoản Google để chuẩn bị hoạt động, gửi bài cho bé, tạo mã kết nối riêng cho phụ huynh và đồng bộ xuyên suốt nhiều thiết bị.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border-2 border-[#328A80] bg-[#F2FBF9] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#21635B]">
                    <Cloud className="w-5 h-5 text-[#328A80]" />
                    Đồng bộ đa thiết bị (Khuyên dùng)
                  </div>
                  <p className="text-xs font-semibold text-[#475569] leading-relaxed">
                    Dữ liệu lớp học, hoạt động cô gửi và phản hồi từ gia đình được đồng bộ an toàn giữa máy tính của cô, máy tính bảng của bé và điện thoại của ba mẹ.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy || authLoading}
                  onClick={() => handleGoogleLogin('teacher')}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#328A80] hover:bg-[#246E66] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  {busy ? 'Đang đăng nhập...' : 'Đăng nhập bằng Google'}
                </button>
              </div>

              <div className="rounded-2xl border-2 border-[#E5DFD2] bg-[#FFFDF8] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#475569]">
                    <WifiOff className="w-5 h-5 text-[#B47412]" />
                    Dùng ngay trên máy này (Lưu cục bộ)
                  </div>
                  <p className="text-xs font-semibold text-[#64748B] leading-relaxed">
                    Phù hợp khi cô muốn trải nghiệm nhanh hoặc dạy trên màn hình lớp chưa đăng nhập. Dữ liệu chỉ lưu trong trình duyệt này cho đến khi cô đăng nhập Google.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onEnterTeacherOfflineLocal}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#328A80] text-[#1E293B] font-display font-bold text-sm cursor-pointer"
                >
                  Mở Góc học liệu trên máy này
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="text-sm font-bold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-2xl px-4 py-3">
                {errorMsg}
              </p>
            )}
          </div>
        )}

        {/* FAMILY SPACE ACCESS GATE */}
        {targetSpace === 'family' && (
          <div className="bg-white/95 backdrop-blur-md rounded-[32px] border-2 border-[#F7CCB4] p-6 sm:p-8 shadow-[0_20px_42px_-20px_rgba(220,106,53,0.18)] space-y-6 my-auto">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <SonCaMascot
                mood="dong_vien"
                size="md"
                avatarOnly
                customMascotDataUrl={brand.customMascotDataUrl}
              />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9A421E]">
                  GIA ĐÌNH CÙNG BÉ
                </p>
                <h1 className="font-display font-bold text-2xl text-[#1E293B]">
                  Kết nối riêng tư cùng hành trình của bé
                </h1>
                <p className="text-sm font-semibold text-[#475569]">
                  Mỗi gia đình chỉ xem được thông tin, sản phẩm và lời nhắn cô chia sẻ dành riêng cho bé nhà mình thông qua mã kết nối do cô giáo cấp.
                </p>
              </div>
            </div>

            {/* Step 1: Google Sign-In status */}
            <div className="rounded-2xl border border-[#FED7AA] bg-[#FFFBF5] p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {authUser ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-[#EA580C] shrink-0" />
                  )}
                  <div>
                    <p className="font-display font-bold text-sm text-[#1E293B]">
                      {authUser
                        ? `Đã đăng nhập: ${authUser.displayName || authUser.email}`
                        : 'Bước 1: Đăng nhập tài khoản Google của ba mẹ / người thân'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B]">
                      {authUser
                        ? 'Sẵn sàng nhập mã kết nối từ cô giáo để đồng bộ hành trình của bé.'
                        : 'Giúp bảo mật dữ liệu của bé và đồng bộ lời nhắn 2 chiều cùng cô giáo.'}
                    </p>
                  </div>
                </div>
                {!authUser && (
                  <button
                    type="button"
                    disabled={busy || authLoading}
                    onClick={() => handleGoogleLogin('parent')}
                    className="px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <LogIn className="w-4 h-4" />
                    Đăng nhập Google
                  </button>
                )}
              </div>
            </div>

            {/* Step 2: Pairing Code Form */}
            <form
              onSubmit={handleFamilyCodeSubmit}
              className="rounded-2xl border-2 border-[#FDBA74] bg-white p-5 space-y-4"
            >
              <p className="font-display font-bold text-sm text-[#9A3412] flex items-center gap-2">
                <KeyRound className="w-4 h-4" />
                Bước 2: Nhập mã kết nối riêng do cô giáo gửi
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#475569] mb-1">
                    Mã kết nối của bé
                  </label>
                  <input
                    type="text"
                    value={pairingCode}
                    onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
                    placeholder="Ví dụ: SC8K4M9Q"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-[#CBD5E1] focus:border-[#EA580C] focus:outline-none font-display font-bold tracking-widest uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#475569] mb-1">
                    Vai trò trong gia đình
                  </label>
                  <input
                    type="text"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder="Mẹ của bé / Ba của bé / Ông bà..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-[#CBD5E1] focus:border-[#EA580C] focus:outline-none text-sm font-semibold"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Đang xác thực mã kết nối...' : 'Kết nối với hành trình của bé'}
              </button>
            </form>

            {errorMsg && (
              <p className="text-sm font-bold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-2xl px-4 py-3">
                {errorMsg}
              </p>
            )}

            <p className="text-xs font-semibold text-[#64748B] text-center">
              Nhiều người thân trong gia đình (ba, mẹ, ông bà) đều có thể cùng kết nối vào hành trình của bé bằng mã cô giáo cấp.
            </p>
          </div>
        )}

        <BrandFooter brand={brand} onOpenAbout={onOpenAbout} />
      </div>
    </div>
  );
};
