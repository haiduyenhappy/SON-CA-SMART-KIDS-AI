import type {
  ActivityItem,
  ActivityRecord,
  AppState,
  ChildProfile,
  DevDomain,
  DifficultyLevel,
  GardenRewardKind,
} from '../types/app';
import { DEFAULT_BRAND_PROFILE } from '../config/brand';

const STORAGE_KEY = 'smart_kids_ai_be_thong_thai_v1';

export const DOMAIN_LABELS: Record<DevDomain, string> = {
  toan_hoc: 'Toán học sơ đẳng',
  ngon_ngu: 'Ngôn ngữ & Giao tiếp',
  tu_duy: 'Tư duy logic & Ghi nhớ',
  kham_pha_khoa_hoc: 'Khám phá Khoa học & Xã hội',
  nghe_thuat: 'Nghệ thuật & Sáng tạo',
  ky_nang_lop_mot: 'Tâm thế vào lớp Một & Công nghệ',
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
      preferredLevel: 'kham_pha',
      autoAdaptLevel: true,
      isSample: true,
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
      preferredLevel: 'lam_quen',
      autoAdaptLevel: true,
      isSample: true,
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
      preferredLevel: 'thu_suc',
      autoAdaptLevel: true,
      isSample: true,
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
        note: 'Bé tự tin thả lá cây và viên sỏi vào chậu nước ở góc thiên nhiên, biết nói lá nổi còn sỏi chìm.',
        nextSuggestion: 'Cho bé thử thêm thí nghiệm pha trộn màu sắc ở góc tạo hình.',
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
        realWorldStep: 'Cùng cô và các bạn ra góc thiên nhiên tưới nước cho chậu đậu xanh và quan sát lá mầm.',
        createdAt: todayIso,
      },
    ],
    inclusive: {
      largeVisuals: false,
      fewerOptions: false,
      reduceMotion: false,
      speechRate: 0.92,
      soundEnabled: true,
      musicEffectsEnabled: true,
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
  const defaultChild: ChildProfile = {
    id: `be-${Date.now()}`,
    name: 'Bé Yêu',
    avatarEmoji: '🐰',
    ageGroup: '4-5',
    preferredLevel: 'lam_quen',
    autoAdaptLevel: true,
    isSample: false,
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
    inclusive: {
      largeVisuals: false,
      fewerOptions: false,
      reduceMotion: false,
      speechRate: 0.92,
      soundEnabled: true,
      musicEffectsEnabled: true,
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
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialSampleState();
    if (!parsed.children || parsed.children.length === 0) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      inclusive: { ...fallback.inclusive, ...(parsed.inclusive ?? {}) },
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

/**
 * Adaptive level recommendation based on multiple recent activities (not just one attempt).
 * Never labels children or diagnoses abilities.
 */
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
    (a) =>
      a.ageGroups.includes(child.ageGroup) &&
      (showEnglish || a.worldId !== 9)
  );

  // Prioritize uncompleted activities matching recommended level, across diverse worlds
  const preferred = eligible.filter(
    (a) => !completedIds.has(a.id) && a.difficulty === recommendedLevel
  );
  const others = eligible.filter((a) => !completedIds.has(a.id) && a.difficulty !== recommendedLevel);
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
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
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
    'Độ tuổi',
    'Ngày',
    'Lĩnh vực phát triển',
    'Ngữ cảnh',
    'Hoạt động / Ghi nhận của cô',
    'Gợi ý hoạt động tiếp theo',
  ];

  const rows: string[][] = [];

  for (const child of state.children) {
    for (const rec of child.records) {
      const supportText =
        rec.supportLevel === 'tu_thuc_hien'
          ? 'Bé tự tin hoàn thành'
          : rec.supportLevel === 'co_goi_y'
          ? 'Bé hoàn thành khi có gợi ý nhẹ'
          : 'Bé cùng cô khám phá thêm';
      rows.push([
        child.name,
        AGE_LABELS[child.ageGroup],
        rec.completedAt.slice(0, 10),
        DOMAIN_LABELS[rec.domain],
        'Hoạt động trên màn hình',
        `${rec.activityTitle} (${supportText}, ${rec.attempts} lần thử)`,
        'Tiếp tục mở rộng bằng trải nghiệm đồ vật thật',
      ]);
    }
    const childObs = state.observations.filter((o) => o.childId === child.id);
    for (const obs of childObs) {
      rows.push([
        child.name,
        AGE_LABELS[child.ageGroup],
        obs.date,
        DOMAIN_LABELS[obs.domain],
        obs.context === 'hoat_dong_thuc_te' ? 'Quan sát hoạt động thực tế' : 'Quan sát hoạt động học số',
        obs.note,
        obs.nextSuggestion,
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
  a.download = `tong-hop-quan-sat-son-ca-smart-kids-ai-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function computeSupportLevel(attempts: number, usedHint: boolean): ActivityRecord['supportLevel'] {
  if (attempts <= 1 && !usedHint) return 'tu_thuc_hien';
  if (attempts <= 2) return 'co_goi_y';
  return 'cung_co_kham_pha';
}
