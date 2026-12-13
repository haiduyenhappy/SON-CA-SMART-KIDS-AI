import type {
  ActivityItem,
  ActivityRecord,
  ActivitySessionRecord,
  AppState,
  AssessmentLevel,
  ChildProfile,
  DevDomain,
  DevelopmentalArea8,
  DifficultyLevel,
  FamilyMessageCategory,
  GardenRewardKind,
  WorldId,
} from '../types/app';
import { DEFAULT_BRAND_PROFILE } from '../config/brand';

const STORAGE_KEY = 'smart_kids_ai_be_thong_thai_v1';
const LEGACY_BACKUP_KEY = 'son_ca_smart_kids_ai_backup_pre_v2';

export const DOMAIN_LABELS: Record<DevDomain, string> = {
  toan_hoc: 'Toán học sơ đẳng',
  ngon_ngu: 'Ngôn ngữ & Giao tiếp',
  tu_duy: 'Tư duy logic & Ghi nhớ',
  kham_pha_khoa_hoc: 'Khám phá Khoa học & Xã hội',
  nghe_thuat: 'Nghệ thuật & Sáng tạo',
  ky_nang_lop_mot: 'Tâm thế vào lớp Một & Công nghệ',
};

export const DEV_AREA_8_LABELS: Record<
  DevelopmentalArea8,
  { label: string; color: string; bg: string; emoji: string }
> = {
  nhan_thuc_toan_hoc: {
    label: 'Nhận thức toán học',
    color: '#0284C7',
    bg: '#E6F4FF',
    emoji: '🔢',
  },
  phat_trien_ngon_ngu: {
    label: 'Phát triển ngôn ngữ',
    color: '#16A34A',
    bg: '#E6FAEC',
    emoji: '💬',
  },
  tu_duy_logic: {
    label: 'Tư duy logic',
    color: '#9333EA',
    bg: '#F3EBFF',
    emoji: '🧩',
  },
  kha_nang_quan_sat: {
    label: 'Khả năng quan sát',
    color: '#0891B2',
    bg: '#DCF8FC',
    emoji: '🔎',
  },
  kha_nang_ghi_nho: {
    label: 'Khả năng ghi nhớ',
    color: '#65A30D',
    bg: '#EFFBD8',
    emoji: '🪴',
  },
  kham_pha_khoa_hoc: {
    label: 'Khám phá khoa học',
    color: '#D97706',
    bg: '#FFF5D6',
    emoji: '🧪',
  },
  kha_nang_sang_tao: {
    label: 'Khả năng sáng tạo',
    color: '#EA580C',
    bg: '#FFF0DF',
    emoji: '🎨',
  },
  tu_duy_trinh_tu_giai_quyet_van_de: {
    label: 'Tư duy trình tự & giải quyết vấn đề',
    color: '#4F46E5',
    bg: '#E7EBFF',
    emoji: '🤖',
  },
};

export const ASSESSMENT_LEVEL_META: Record<
  AssessmentLevel,
  { label: string; shortLabel: string; badgeClass: string; emoji: string }
> = {
  can_ho_tro: {
    label: 'Bé cần cô hỗ trợ',
    shortLabel: 'Cần hỗ trợ',
    badgeClass: 'bg-[#FFF4E5] text-[#B45309] border-[#FDE68A]',
    emoji: '🌱',
  },
  dang_tien_bo: {
    label: 'Bé đang tiến bộ',
    shortLabel: 'Đang tiến bộ',
    badgeClass: 'bg-[#E6F4FF] text-[#0369A1] border-[#BAE6FD]',
    emoji: '🌿',
  },
  tu_thuc_hien: {
    label: 'Bé có thể tự thực hiện',
    shortLabel: 'Tự thực hiện',
    badgeClass: 'bg-[#E6FAEC] text-[#15803D] border-[#BBF7D0]',
    emoji: '🌸',
  },
};

export const FAMILY_MESSAGE_CATEGORY_LABELS: Record<FamilyMessageCategory, string> = {
  loi_nhan_yeu_thuong: 'Lời nhắn yêu thương',
  dieu_be_da_lam_duoc: 'Điều bé đã làm được',
  goi_y_tai_nha: 'Gợi ý hoạt động tại nhà',
  hoat_dong_cung_gia_dinh: 'Hoạt động cô mời gia đình cùng thực hiện',
  loi_dong_vien: 'Lời động viên',
  trao_doi_tien_bo: 'Trao đổi về sự tiến bộ của bé',
  chia_se_tu_gia_dinh: 'Lời chia sẻ từ gia đình',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  lam_quen: 'Bé làm quen',
  kham_pha: 'Bé khám phá',
  thu_suc: 'Bé thử sức',
};

export const AGE_LABELS = {
  '3-4': 'Bé 3–4 tuổi',
  '4-5': 'Bé 4–5 tuổi',
  '5-6': 'Bé 5–6 tuổi',
} as const;

export const GARDEN_REWARD_META: Record<
  GardenRewardKind,
  { label: string; emoji: string; praise: string }
> = {
  la: { label: 'Chiếc lá non', emoji: '🌿', praise: 'Một chiếc lá xanh vừa nảy mầm trong vườn của bé!' },
  hoa: { label: 'Bông hoa tươi', emoji: '🌸', praise: 'Một bông hoa xinh vừa nở rộ mừng bé hoàn thành!' },
  buom: { label: 'Chú bướm xinh', emoji: '🦋', praise: 'Một chú bướm nhỏ ghé thăm khu vườn của bé!' },
  qua: { label: 'Quả ngọt thơm', emoji: '🍓', praise: 'Khu vườn của bé vừa kết thêm một quả ngọt!' },
  nang: { label: 'Tia nắng ấm', emoji: '☀️', praise: 'Một tia nắng vàng ấm áp tỏa sáng vườn của bé!' },
  giot_nuoc: { label: 'Giọt sương mát', emoji: '💧', praise: 'Một giọt sương trong lành tưới mát cây xanh!' },
};

export function mapWorldToDevArea8(worldId: WorldId, domain: DevDomain): DevelopmentalArea8 {
  switch (worldId) {
    case 1:
      return 'nhan_thuc_toan_hoc';
    case 2:
    case 6:
    case 9:
      return 'phat_trien_ngon_ngu';
    case 3:
      return 'tu_duy_logic';
    case 4:
      return 'kham_pha_khoa_hoc';
    case 5:
      return 'kha_nang_quan_sat';
    case 7:
      return 'kha_nang_sang_tao';
    case 8:
      return 'kha_nang_ghi_nho';
    case 10:
    case 11:
    case 12:
      return 'tu_duy_trinh_tu_giai_quyet_van_de';
    default:
      if (domain === 'toan_hoc') return 'nhan_thuc_toan_hoc';
      if (domain === 'ngon_ngu') return 'phat_trien_ngon_ngu';
      if (domain === 'kham_pha_khoa_hoc') return 'kham_pha_khoa_hoc';
      if (domain === 'nghe_thuat') return 'kha_nang_sang_tao';
      if (domain === 'ky_nang_lop_mot') return 'tu_duy_trinh_tu_giai_quyet_van_de';
      return 'tu_duy_logic';
  }
}

export function generateSecurePairingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = '';
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

export function createInitialSampleState(): AppState {
  const now = new Date();
  const todayIso = now.toISOString();
  const yesterdayIso = new Date(now.getTime() - 86400000).toISOString();

  const sampleChildren: ChildProfile[] = [
    {
      id: 'sample-soc-nau',
      name: 'Bé Sóc Nâu (Mẫu)',
      avatarEmoji: '🐿️',
      ageGroup: '4-5',
      className: 'Lớp Chồi Sơn Ca',
      groupName: 'Nhóm Hoa Nắng',
      archived: false,
      preferredLevel: 'kham_pha',
      autoAdaptLevel: true,
      isSample: true,
      createdAt: yesterdayIso,
      teacherNoteForFamily:
        'Hôm nay Sóc Nâu rất hào hứng khi đếm quả táo và chia sẻ ý tưởng trong thí nghiệm vật chìm – vật nổi. Ba mẹ có thể cùng bé đếm trái cây khi chuẩn bị bữa tối nhé!',
      records: [
        {
          id: 'rec-s1',
          activityId: 'w1-count-apple-4',
          activityTitle: 'Hái táo cùng Sơn Ca (4 quả)',
          worldId: 1,
          domain: 'toan_hoc',
          completedAt: todayIso,
          attempts: 1,
          usedHint: false,
          supportLevel: 'tu_thuc_hien',
          source: 'assigned',
          durationSec: 95,
        },
        {
          id: 'rec-s2',
          activityId: 'w2-letter-a',
          activityTitle: 'Làm quen chữ cái a – Quả cam, con cá',
          worldId: 2,
          domain: 'ngon_ngu',
          completedAt: todayIso,
          attempts: 1,
          usedHint: false,
          supportLevel: 'tu_thuc_hien',
          source: 'self_selected',
          durationSec: 80,
        },
        {
          id: 'rec-s3',
          activityId: 'w4-stem-sink-float',
          activityTitle: 'Thí nghiệm: Vật chìm và vật nổi',
          worldId: 4,
          domain: 'kham_pha_khoa_hoc',
          completedAt: yesterdayIso,
          attempts: 2,
          usedHint: true,
          supportLevel: 'co_goi_y',
          source: 'assigned',
          durationSec: 145,
        },
      ],
      garden: [
        {
          id: 'g-s1',
          kind: 'hoa',
          activityTitle: 'Hái táo cùng Sơn Ca',
          earnedAt: todayIso,
          xPercent: 22,
          yPercent: 68,
        },
        {
          id: 'g-s2',
          kind: 'buom',
          activityTitle: 'Làm quen chữ cái a',
          earnedAt: todayIso,
          xPercent: 52,
          yPercent: 34,
        },
        {
          id: 'g-s3',
          kind: 'la',
          activityTitle: 'Vật chìm và vật nổi',
          earnedAt: yesterdayIso,
          xPercent: 72,
          yPercent: 66,
        },
      ],
    },
    {
      id: 'sample-meo-muop',
      name: 'Bé Mèo Mướp (Mẫu)',
      avatarEmoji: '🐱',
      ageGroup: '3-4',
      className: 'Lớp Mầm Sơn Ca',
      groupName: 'Nhóm Mây Hồng',
      archived: false,
      preferredLevel: 'lam_quen',
      autoAdaptLevel: true,
      isSample: true,
      createdAt: yesterdayIso,
      teacherNoteForFamily:
        'Mèo Mướp thích nghe truyện và nhận biết màu sắc rất nhanh. Gia đình cùng bé chỉ tên đồ vật hình tròn quanh nhà nhé!',
      records: [
        {
          id: 'rec-m1',
          activityId: 'w1-shape-circle',
          activityTitle: 'Tìm bạn Hình tròn quanh bé',
          worldId: 1,
          domain: 'toan_hoc',
          completedAt: todayIso,
          attempts: 1,
          usedHint: false,
          supportLevel: 'tu_thuc_hien',
          source: 'self_selected',
          durationSec: 70,
        },
      ],
      garden: [
        {
          id: 'g-m1',
          kind: 'nang',
          activityTitle: 'Tìm bạn Hình tròn quanh bé',
          earnedAt: todayIso,
          xPercent: 36,
          yPercent: 26,
        },
      ],
    },
    {
      id: 'sample-gau-truc',
      name: 'Bé Gấu Trúc (Mẫu)',
      avatarEmoji: '🐼',
      ageGroup: '5-6',
      className: 'Lớp Lá Sơn Ca',
      groupName: 'Nhóm Họa Mi',
      archived: false,
      preferredLevel: 'thu_suc',
      autoAdaptLevel: true,
      isSample: true,
      createdAt: yesterdayIso,
      teacherNoteForFamily:
        'Gấu Trúc rất thích điều khiển Robot tìm kho báu và sắp xếp cặp sách chuẩn bị vào lớp Một. Bé diễn đạt câu ngày càng trọn vẹn hơn!',
      records: [
        {
          id: 'rec-g1',
          activityId: 'w10-robot-1',
          activityTitle: 'Robot đi tìm ngôi sao đầu tiên',
          worldId: 10,
          domain: 'ky_nang_lop_mot',
          completedAt: todayIso,
          attempts: 1,
          usedHint: false,
          supportLevel: 'tu_thuc_hien',
          source: 'assigned',
          durationSec: 110,
        },
      ],
      garden: [
        {
          id: 'g-g1',
          kind: 'qua',
          activityTitle: 'Robot đi tìm ngôi sao đầu tiên',
          earnedAt: todayIso,
          xPercent: 60,
          yPercent: 64,
        },
      ],
    },
  ];

  const sampleSessions: ActivitySessionRecord[] = [
    {
      id: 'sess-sample-1',
      childId: 'sample-soc-nau',
      assignmentId: 'asg-sample-1',
      activityId: 'w1-count-apple-4',
      activityTitle: 'Hái táo cùng Sơn Ca (4 quả)',
      worldId: 1,
      domain: 'toan_hoc',
      source: 'assigned',
      status: 'completed',
      attempts: 1,
      hintsUsed: 0,
      independenceLevel: 'tu_thuc_hien',
      durationSec: 95,
      events: [
        { type: 'start', at: todayIso, detail: 'Bé bắt đầu khám phá hoạt động cô gửi' },
        { type: 'attempt', at: todayIso, detail: 'Bé chạm đếm từng quả táo rõ ràng đến 4' },
        { type: 'complete', at: todayIso, detail: 'Bé hoàn thành tự tin và nhận bông hoa tươi' },
      ],
      startedAt: todayIso,
      completedAt: todayIso,
      updatedAt: todayIso,
    },
  ];

  return {
    activeChildId: 'sample-soc-nau',
    children: sampleChildren,
    artworks: [],
    observations: [
      {
        id: 'obs-sample-1',
        childId: 'sample-soc-nau',
        date: todayIso.slice(0, 10),
        domain: 'kham_pha_khoa_hoc',
        context: 'hoat_dong_thuc_te',
        level: 'tu_thuc_hien',
        note: 'Bé tự tin thả lá cây và viên sỏi vào chậu nước ở góc thiên nhiên, biết nói lá nổi còn sỏi chìm.',
        strengths: 'Bé quan sát rất tinh tế và diễn đạt câu rõ ràng khi thử nghiệm.',
        practiceAreas: 'Khuyến khích bé đặt thêm câu hỏi “vì sao” cùng các bạn trong nhóm.',
        interestNote: 'Rất hào hứng, mỉm cười suốt hoạt động.',
        cooperationNote: 'Biết nhường lượt cho bạn thả vật vào chậu nước.',
        persistenceNote: 'Kiên nhẫn thử lại 2 lần với chiếc thìa nhựa.',
        nextSuggestion: 'Cho bé thử thêm thí nghiệm pha trộn màu sắc ở góc tạo hình.',
        sharedWithFamily: true,
        createdAt: todayIso,
      },
    ],
    customActivities: [],
    playlists: [
      {
        id: 'playlist-sample-1',
        title: 'Chuỗi khám phá: Khu vườn mùa xuân (Mẫu)',
        ageGroup: '4-5',
        theme: 'Thế giới thực vật',
        activityIds: ['w1-count-apple-4', 'w4-stem-plant', 'w6-story-hat-mam', 'w7-color-flower'],
        realWorldStep:
          'Cùng cô và các bạn ra góc thiên nhiên tưới nước cho chậu đậu xanh và quan sát lá mầm.',
        createdAt: todayIso,
      },
    ],
    assignments: [
      {
        id: 'asg-sample-1',
        batchId: 'batch-sample-1',
        childId: 'sample-soc-nau',
        targetScope: 'child',
        activityId: 'w1-count-apple-4',
        activityTitle: 'Hái táo cùng Sơn Ca (4 quả)',
        worldId: 1,
        topic: 'Khu vườn mùa xuân',
        teacherNote: 'Bé cùng bạn Sơn Ca đếm thật chậm từng quả táo chín đỏ nhé!',
        startDate: todayIso.slice(0, 10),
        recommendedWindow: 'Trong tuần này',
        orderIndex: 0,
        status: 'da_kham_pha',
        createdAt: yesterdayIso,
        updatedAt: todayIso,
      },
      {
        id: 'asg-sample-2',
        batchId: 'batch-sample-1',
        childId: 'sample-soc-nau',
        targetScope: 'child',
        activityId: 'w4-stem-plant',
        activityTitle: 'Hạt mầm lớn lên như thế nào?',
        worldId: 4,
        topic: 'Khu vườn mùa xuân',
        teacherNote: 'Bé quan sát xem hạt mầm cần những gì để vươn lên thành cây xanh nhé!',
        startDate: todayIso.slice(0, 10),
        recommendedWindow: 'Trong tuần này',
        orderIndex: 1,
        status: 'chua_kham_pha',
        createdAt: todayIso,
        updatedAt: todayIso,
      },
      {
        id: 'asg-sample-3',
        batchId: 'batch-sample-1',
        childId: 'sample-soc-nau',
        targetScope: 'child',
        activityId: 'w6-story-hat-mam',
        activityTitle: 'Câu chuyện Hạt Mầm nhỏ',
        worldId: 6,
        topic: 'Khu vườn mùa xuân',
        teacherNote: 'Bé nghe truyện cùng ba mẹ buổi tối và kể lại điều bé thích nhất nhé!',
        startDate: todayIso.slice(0, 10),
        recommendedWindow: 'Cuối tuần',
        orderIndex: 2,
        status: 'chua_kham_pha',
        createdAt: todayIso,
        updatedAt: todayIso,
      },
    ],
    sessions: sampleSessions,
    pairingCodes: [],
    caregiverLinks: [],
    messages: [
      {
        id: 'msg-sample-1',
        childId: 'sample-soc-nau',
        senderRole: 'teacher',
        senderName: DEFAULT_BRAND_PROFILE.authorTitleName,
        category: 'dieu_be_da_lam_duoc',
        content:
          'Chào gia đình bé Sóc Nâu! Hôm nay ở lớp bé rất vui khi đếm táo và tham gia thí nghiệm vật chìm – vật nổi. Cuối tuần ba mẹ có thể cùng bé tưới cây và trò chuyện thêm về lá mầm nhé!',
        readByRecipient: false,
        createdAt: todayIso,
      },
    ],
    familyLogs: [
      {
        id: 'flog-sample-1',
        childId: 'sample-soc-nau',
        parentName: 'Gia đình bé Sóc Nâu (Mẫu)',
        activityTitle: 'Cùng bé đếm trái cây trên bàn ăn',
        worldId: 1,
        completedAtHome: true,
        reflectionNote:
          'Tối qua bé tự đếm được 4 quả cam và rất vui khi chia cam cho ông bà và ba mẹ.',
        createdAt: todayIso,
      },
    ],
    inclusive: {
      largeVisuals: false,
      fewerOptions: false,
      reduceMotion: false,
      speechRate: 0.9,
      soundEnabled: true,
      backgroundMusicEnabled: false,
      musicEffectsEnabled: true,
      voiceVolume: 0.9,
      bgMusicVolume: 0.2,
      iconPriorityMode: false,
      tapInsteadOfDragHint: true,
    },
    teacherSettings: {
      showEnglishWorld: true,
      screenTimeReminderMinutes: 15,
      favoriteActivityIds: ['w1-count-apple-4', 'w4-stem-sink-float', 'w10-robot-1'],
    },
    brand: { ...DEFAULT_BRAND_PROFILE, colors: { ...DEFAULT_BRAND_PROFILE.colors } },
    hasSampleData: true,
  };
}

export function createCleanEmptyState(): AppState {
  const nowIso = new Date().toISOString();
  const defaultChild: ChildProfile = {
    id: `be-${Date.now()}`,
    name: 'Bé Yêu',
    avatarEmoji: '🐰',
    ageGroup: '4-5',
    className: 'Lớp Sơn Ca',
    groupName: 'Nhóm Mặt Trời',
    archived: false,
    preferredLevel: 'lam_quen',
    autoAdaptLevel: true,
    isSample: false,
    createdAt: nowIso,
    teacherNoteForFamily: 'Chúc gia đình và bé có những phút giây khám phá thật vui bên nhau!',
    records: [],
    garden: [],
  };

  return {
    activeChildId: defaultChild.id,
    children: [defaultChild],
    artworks: [],
    observations: [],
    customActivities: [],
    playlists: [],
    assignments: [],
    sessions: [],
    pairingCodes: [],
    caregiverLinks: [],
    messages: [],
    familyLogs: [],
    inclusive: {
      largeVisuals: false,
      fewerOptions: false,
      reduceMotion: false,
      speechRate: 0.9,
      soundEnabled: true,
      backgroundMusicEnabled: false,
      musicEffectsEnabled: true,
      voiceVolume: 0.9,
      bgMusicVolume: 0.2,
      iconPriorityMode: false,
      tapInsteadOfDragHint: true,
    },
    teacherSettings: {
      showEnglishWorld: true,
      screenTimeReminderMinutes: 15,
      favoriteActivityIds: [],
    },
    brand: { ...DEFAULT_BRAND_PROFILE, colors: { ...DEFAULT_BRAND_PROFILE.colors } },
    hasSampleData: false,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return createInitialSampleState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSampleState();

    // Auto-backup existing pre-restructuring data once so zero records are ever lost
    if (!window.localStorage.getItem(LEGACY_BACKUP_KEY)) {
      try {
        window.localStorage.setItem(LEGACY_BACKUP_KEY, raw);
      } catch {
        // Ignore quota error for backup
      }
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialSampleState();
    if (!parsed.children || parsed.children.length === 0) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      children: parsed.children.map((c) => ({
        ...c,
        className: c.className ?? 'Lớp Sơn Ca',
        groupName: c.groupName ?? 'Nhóm Hoa Nắng',
        archived: c.archived ?? false,
        records: Array.isArray(c.records) ? c.records : [],
        garden: Array.isArray(c.garden) ? c.garden : [],
      })),
      assignments: Array.isArray(parsed.assignments) ? parsed.assignments : fallback.assignments,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : fallback.sessions,
      pairingCodes: Array.isArray(parsed.pairingCodes) ? parsed.pairingCodes : [],
      caregiverLinks: Array.isArray(parsed.caregiverLinks) ? parsed.caregiverLinks : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : fallback.messages,
      familyLogs: Array.isArray(parsed.familyLogs) ? parsed.familyLogs : fallback.familyLogs,
      inclusive: (() => {
        const saved: Partial<AppState['inclusive']> = parsed.inclusive ?? {};
        // One-time heal so legacy saved settings with muted sound or 0% volume never silence SON CA VOICE
        const AUDIO_HEAL_KEY = 'sonca_voice_audio_healed_v3';
        let needsLegacyHeal = false;
        try {
          if (!window.localStorage.getItem(AUDIO_HEAL_KEY)) {
            needsLegacyHeal = true;
            window.localStorage.setItem(AUDIO_HEAL_KEY, '1');
          }
        } catch {
          // ignore storage quota errors
        }

        const rawVol = typeof saved.voiceVolume === 'number' && !Number.isNaN(saved.voiceVolume)
          ? saved.voiceVolume
          : 0.9;
        const safeVoiceVolume =
          rawVol < 0.2 || (needsLegacyHeal && rawVol < 0.8)
            ? 0.9
            : Math.min(1, Math.max(0.2, rawVol));

        const safeSoundEnabled = needsLegacyHeal
          ? true
          : typeof saved.soundEnabled === 'boolean'
          ? saved.soundEnabled
          : true;

        const rawRate =
          typeof saved.speechRate === 'number' && !Number.isNaN(saved.speechRate)
            ? saved.speechRate
            : 0.9;

        return {
          ...fallback.inclusive,
          ...saved,
          soundEnabled: safeSoundEnabled,
          speechRate: Math.min(1.05, Math.max(0.78, rawRate)),
          backgroundMusicEnabled:
            typeof saved.backgroundMusicEnabled === 'boolean'
              ? saved.backgroundMusicEnabled
              : false,
          voiceVolume: safeVoiceVolume,
          bgMusicVolume:
            typeof saved.bgMusicVolume === 'number' && !Number.isNaN(saved.bgMusicVolume)
              ? Math.min(0.55, Math.max(0.05, saved.bgMusicVolume))
              : 0.2,
        };
      })(),
      teacherSettings: { ...fallback.teacherSettings, ...(parsed.teacherSettings ?? {}) },
      brand: {
        ...DEFAULT_BRAND_PROFILE,
        ...(parsed.brand ?? {}),
        colors: {
          ...DEFAULT_BRAND_PROFILE.colors,
          ...(parsed.brand?.colors ?? {}),
        },
      },
    };
  } catch {
    return createInitialSampleState();
  }
}

export function saveAppState(state: AppState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gently
  }
}

export function recommendDifficultyForChild(child: ChildProfile): DifficultyLevel {
  if (!child.autoAdaptLevel) return child.preferredLevel;
  const recent = child.records.slice(-5);
  if (recent.length < 3) {
    if (child.ageGroup === '3-4') return 'lam_quen';
    if (child.ageGroup === '4-5') return 'kham_pha';
    return 'thu_suc';
  }
  const independentCount = recent.filter((r) => r.attempts === 1 && !r.usedHint).length;
  const needSupportCount = recent.filter((r) => r.attempts >= 3 || r.usedHint).length;

  if (independentCount >= 4) return 'thu_suc';
  if (needSupportCount >= 3) return 'lam_quen';
  return 'kham_pha';
}

export function pickNextGardenReward(existingCount: number): GardenRewardKind {
  const cycle: GardenRewardKind[] = ['la', 'hoa', 'buom', 'qua', 'nang', 'giot_nuoc'];
  return cycle[existingCount % cycle.length];
}

export function buildRecommendedActivities(
  child: ChildProfile,
  allActivities: ActivityItem[],
  showEnglish: boolean
): ActivityItem[] {
  const recommendedLevel = recommendDifficultyForChild(child);
  const completedIds = new Set(child.records.map((r) => r.activityId));
  const eligible = allActivities.filter(
    (a) => a.ageGroups.includes(child.ageGroup) && (showEnglish || a.worldId !== 9)
  );

  const preferred = eligible.filter(
    (a) => !completedIds.has(a.id) && a.difficulty === recommendedLevel
  );
  const others = eligible.filter(
    (a) => !completedIds.has(a.id) && a.difficulty !== recommendedLevel
  );
  const pool = [...preferred, ...others, ...eligible];

  const picked: ActivityItem[] = [];
  const usedWorlds = new Set<number>();
  for (const act of pool) {
    if (picked.length >= 6) break;
    if (!usedWorlds.has(act.worldId) || picked.length >= 4) {
      if (!picked.some((p) => p.id === act.id)) {
        picked.push(act);
        usedWorlds.add(act.worldId);
      }
    }
  }
  return picked;
}

export function exportStateAsJson(state: AppState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `son-ca-smart-kids-ai-sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportObservationsAsCsv(state: AppState) {
  const brand = state.brand ?? DEFAULT_BRAND_PROFILE;
  const metaRows = [
    [`${brand.appName} – ${brand.appVietnameseTitle}`],
    [`Người thiết kế sư phạm: ${brand.authorTitleName} · ${brand.schoolName} · ${brand.locality}`],
    [],
  ];
  const headers = [
    'Tên bé',
    'Lớp / Nhóm',
    'Độ tuổi',
    'Ngày',
    'Lĩnh vực phát triển',
    'Ngữ cảnh',
    'Mức độ đồng hành',
    'Hoạt động / Ghi nhận của cô',
    'Gợi ý hoạt động tiếp theo',
    'Chia sẻ với gia đình',
  ];

  const rows: string[][] = [];

  for (const child of state.children) {
    const classInfo = [child.className, child.groupName].filter(Boolean).join(' - ');
    for (const rec of child.records) {
      const supportText =
        rec.supportLevel === 'tu_thuc_hien'
          ? 'Bé có thể tự thực hiện'
          : rec.supportLevel === 'co_goi_y'
          ? 'Bé đang tiến bộ'
          : 'Bé cần cô hỗ trợ';
      rows.push([
        child.name,
        classInfo,
        AGE_LABELS[child.ageGroup],
        rec.completedAt.slice(0, 10),
        DOMAIN_LABELS[rec.domain],
        rec.source === 'assigned' ? 'Hoạt động cô gửi' : 'Bé tự chọn khám phá',
        supportText,
        `${rec.activityTitle} (${rec.attempts} lần thử)`,
        'Tiếp tục mở rộng bằng trải nghiệm đồ vật thật',
        'Có',
      ]);
    }
    const childObs = state.observations.filter((o) => o.childId === child.id);
    for (const obs of childObs) {
      const levelText = obs.level
        ? ASSESSMENT_LEVEL_META[obs.level].label
        : 'Đang theo dõi';
      rows.push([
        child.name,
        classInfo,
        AGE_LABELS[child.ageGroup],
        obs.date,
        DOMAIN_LABELS[obs.domain],
        obs.context === 'hoat_dong_thuc_te'
          ? 'Quan sát hoạt động thực tế'
          : 'Quan sát hoạt động học số',
        levelText,
        [obs.note, obs.strengths, obs.practiceAreas].filter(Boolean).join(' | '),
        obs.nextSuggestion,
        obs.sharedWithFamily ? 'Đã chia sẻ' : 'Ghi chú riêng của cô',
      ]);
    }
    const childFamilyLogs = state.familyLogs.filter((l) => l.childId === child.id);
    for (const log of childFamilyLogs) {
      rows.push([
        child.name,
        classInfo,
        AGE_LABELS[child.ageGroup],
        log.createdAt.slice(0, 10),
        'Gia đình cùng bé',
        'Hoạt động tại nhà',
        log.completedAtHome ? 'Gia đình đã cùng bé thực hiện' : 'Đang thực hiện',
        `${log.activityTitle}: ${log.reflectionNote}`,
        'Cô phản hồi và tiếp nối ở lớp',
        'Từ gia đình',
      ]);
    }
  }

  const escapeCsv = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' +
    [
      ...metaRows.map((r) => r.map(escapeCsv).join(',')),
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => r.map(escapeCsv).join(',')),
    ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hanh-trinh-giao-duc-son-ca-smart-kids-ai-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function computeSupportLevel(
  attempts: number,
  usedHint: boolean
): ActivityRecord['supportLevel'] {
  if (attempts <= 1 && !usedHint) return 'tu_thuc_hien';
  if (attempts <= 2) return 'co_goi_y';
  return 'cung_co_kham_pha';
}

export function computeAssessmentLevel(
  attempts: number,
  usedHint: boolean
): AssessmentLevel {
  if (attempts <= 1 && !usedHint) return 'tu_thuc_hien';
  if (attempts <= 2) return 'dang_tien_bo';
  return 'can_ho_tro';
}
