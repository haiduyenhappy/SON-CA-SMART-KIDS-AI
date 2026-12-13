import type { ActivityItem, BrandProfile, CertificateTemplateId } from '../types/app';

/**
 * Cấu hình thương hiệu tập trung cho SON CA SMART KIDS AI.
 * Chỉnh sửa tại đây hoặc trong "Góc học liệu của cô Nhung -> Thương hiệu & Cô Nhung"
 * sẽ tự động đồng bộ xuyên suốt toàn bộ ứng dụng, học liệu, phiếu ghi nhận và trang in.
 */
export const DEFAULT_BRAND_PROFILE: BrandProfile = {
  appName: 'SON CA SMART KIDS AI',
  appVietnameseTitle: 'THẾ GIỚI HỌC TẬP CỦA BÉ',
  tagline: 'Ươm mầm tri thức – Chắp cánh tương lai.',
  philosophy:
    'Tôn trọng sự khác biệt – Khơi nguồn sáng tạo – Nuôi dưỡng niềm vui học tập.',
  authorTitleName: 'Cô Nguyễn Thị Thùy Nhung',
  authorShortName: 'Nguyễn Thị Thùy Nhung',
  authorMaterialLabel: 'cô Thùy Nhung',
  schoolName: 'Trường Mầm non Sơn Ca',
  locality: 'Phường Hạnh Thông, Thành phố Hồ Chí Minh',
  localityInSentence: 'phường Hạnh Thông, Thành phố Hồ Chí Minh',
  teacherCornerName: 'Góc học liệu của cô Nhung',
  teacherCornerSubtitle:
    'Nơi những ý tưởng giáo dục trở thành niềm vui khám phá của trẻ.',
  greetingSpeech:
    'Xin chào bạn nhỏ! Mình là Sơn Ca, người bạn nhỏ của cô Nhung. Hôm nay, chúng mình sẽ cùng học, cùng chơi và khám phá thật nhiều điều thú vị nhé!',
  year: '2026',
  colors: {
    primary: '#328A80', // Xanh Sơn Ca
    gold: '#F5C76B', // Vàng tri thức
    cream: '#FFF5E1', // Kem ấm áp
    pink: '#F4B6C5', // Hồng yêu thương
    purple: '#B9A6E5', // Tím sáng tạo
  },
};

export interface CertificateTemplateMeta {
  id: CertificateTemplateId;
  title: string;
  badgeEmoji: string;
  subtitle: string;
  defaultNote: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
}

export const CERTIFICATE_TEMPLATES: CertificateTemplateMeta[] = [
  {
    id: 'bong_hoa_kham_pha',
    title: 'Bông hoa khám phá',
    badgeEmoji: '🌸',
    subtitle: 'Ghi nhận niềm say mê tìm hiểu thế giới quanh bé',
    defaultNote:
      'Bé đã quan sát thật chăm chú, mạnh dạn khám phá những điều mới mẻ và gieo thêm niềm vui mỗi ngày!',
    accentHex: '#328A80',
    softBgHex: '#FFF5E1',
    borderHex: '#F4B6C5',
  },
  {
    id: 'ngoi_sao_sang_tao',
    title: 'Ngôi sao sáng tạo',
    badgeEmoji: '⭐',
    subtitle: 'Ghi nhận trí tưởng tượng phong phú và đôi tay khéo léo',
    defaultNote:
      'Bé đã tự tin sáng tạo theo cách riêng thật đáng yêu, luôn mang đến những ý tưởng tươi sáng!',
    accentHex: '#B47412',
    softBgHex: '#FFF9EC',
    borderHex: '#F5C76B',
  },
  {
    id: 'ban_nho_ham_hieu_biet',
    title: 'Bạn nhỏ ham hiểu biết',
    badgeEmoji: '🔍',
    subtitle: 'Ghi nhận tinh thần tò mò khoa học và thích đặt câu hỏi',
    defaultNote:
      'Bé rất thích quan sát, thử nghiệm và đặt những câu hỏi thật thú vị trong hành trình khám phá!',
    accentHex: '#6D54B5',
    softBgHex: '#F6F3FF',
    borderHex: '#B9A6E5',
  },
  {
    id: 'hat_giong_tri_thuc',
    title: 'Hạt giống tri thức',
    badgeEmoji: '🌱',
    subtitle: 'Ghi nhận từng bước trưởng thành dịu dàng của bé',
    defaultNote:
      'Mỗi ngày bé lại lớn khôn thêm một chút, kiên nhẫn lắng nghe và chăm chỉ hoàn thành hoạt động!',
    accentHex: '#257269',
    softBgHex: '#F0FAF8',
    borderHex: '#328A80',
  },
  {
    id: 'canh_chim_kham_pha',
    title: 'Cánh chim khám phá',
    badgeEmoji: '🐦',
    subtitle: 'Ghi nhận sự tự tin, vui tươi cùng bạn nhỏ Sơn Ca',
    defaultNote:
      'Bé đã dũng cảm thử sức cùng bạn Sơn Ca, luôn mỉm cười và lan tỏa năng lượng tích cực!',
    accentHex: '#2E7D74',
    softBgHex: '#FFF6E8',
    borderHex: '#F5C76B',
  },
  {
    id: 'khu_vuon_truong_thanh',
    title: 'Khu vườn trưởng thành',
    badgeEmoji: '🌻',
    subtitle: 'Ghi nhận hành trình gieo mầm yêu thương và sẻ chia',
    defaultNote:
      'Khu vườn của bé ngày càng rực rỡ hoa lá nhờ sự cố gắng bền bỉ và trái tim ấm áp của bé!',
    accentHex: '#B44B6A',
    softBgHex: '#FFF4F7',
    borderHex: '#F4B6C5',
  },
];

/**
 * Tạo dòng ghi nhận nguồn học liệu nhẹ nhàng, đúng tác giả.
 * - Học liệu có sẵn trong hệ thống: ghi nhận đúng thương hiệu & cô Thùy Nhung.
 * - Học liệu do giáo viên khác tự thiết kế (có nhập tên tác giả riêng): ghi nhận đúng tên giáo viên đó,
 *   tuyệt đối không tự động gán tên cô Nhung cho học liệu của người khác.
 */
export function getMaterialAttribution(
  activity: Pick<ActivityItem, 'isCustom' | 'authorName'>,
  brand: BrandProfile
): string {
  const customAuthor = activity.authorName?.trim();
  if (activity.isCustom) {
    if (customAuthor) {
      return `${brand.appName} – Học liệu do ${customAuthor} thiết kế.`;
    }
    return `${brand.appName} – Học liệu giáo viên tự sáng tạo.`;
  }
  return `${brand.appName} – Học liệu của ${brand.authorMaterialLabel}.`;
}
