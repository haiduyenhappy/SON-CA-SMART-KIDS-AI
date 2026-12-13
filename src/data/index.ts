import type { ActivityItem, AgeGroup } from '../types/app';
import { CORE_ACTIVITIES } from './activitiesCore';
import { DISCOVERY_ACTIVITIES } from './activitiesDiscovery';
import { CREATIVE_ACTIVITIES } from './activitiesCreative';
import { FUTURE_ACTIVITIES } from './activitiesFuture';
import { DEEP_ENRICHMENT_ACTIVITIES } from './activitiesDeepEnrichment';

export const BUILT_IN_ACTIVITIES: ActivityItem[] = [
  ...CORE_ACTIVITIES,
  ...DISCOVERY_ACTIVITIES,
  ...CREATIVE_ACTIVITIES,
  ...FUTURE_ACTIVITIES,
  ...DEEP_ENRICHMENT_ACTIVITIES,
];

export { ADVENTURE_META } from './activitiesFuture';
export { WORLDS, GENERATED_ASSETS, getWorldMeta } from './worlds';
export { AGE_STAGE_OVERVIEWS, CURRICULUM_KNOWLEDGE_MAP } from './curriculumMap';

export const INTERACTION_TYPE_LABELS: Record<string, string> = {
  tap_select: 'Chạm chọn hình ảnh / Nghe chọn',
  touch_count: 'Chạm đếm & Thêm bớt trực quan',
  match_pairs: 'Nối các cặp tương ứng',
  sort_classify: 'Kéo thả & Phân loại đồ vật',
  sequence_order: 'Sắp xếp trình tự & Quy luật',
  memory_game: 'Trò chơi Trí nhớ & Âm thanh',
  stem_lab: 'Thí nghiệm STEM 5 bước',
  storybook: 'Truyện kể tương tác nhiều trang',
  art_studio: 'Vẽ, Tô màu, Nét cơ bản & Nhạc cụ',
  robot_grid: 'Điều khiển Robot không cần viết mã',
  maze_path: 'Tìm đường trong mê cung',
  hotspot_explore: 'Khám phá tranh có điểm tương tác',
};

// Offline pedagogical templates for Teachers (used cleanly without pretending to be AI!)
export interface OfflineTeacherTemplate {
  id: string;
  label: string;
  category: 'game' | 'story' | 'stem';
  ageGroup: AgeGroup;
  topic: string;
  educationalGoal: string;
  voiceInstruction: string;
  questionPrompt: string;
  visualCueEmoji: string;
  options: { label: string; emoji: string; isCorrect: boolean }[];
  hintText: string;
  encouragementText: string;
  offlineExtension: string;
}

export const OFFLINE_TEACHER_TEMPLATES: OfflineTeacherTemplate[] = [
  {
    id: 'tpl-1',
    label: 'Mẫu Toán học: Đếm quả đặc sản địa phương',
    category: 'game',
    ageGroup: '4-5',
    topic: 'Đặc sản quê hương',
    educationalGoal: 'Nhận biết số lượng 5 gắn với trái cây quen thuộc tại địa phương.',
    voiceInstruction: 'Bé hãy đếm xem nhóm nào có đúng 5 quả xoài chín vàng nhé!',
    questionPrompt: 'Nhóm nào có 5 quả xoài chín vàng?',
    visualCueEmoji: '🥭',
    options: [
      { label: '5 quả xoài', emoji: '🥭🥭🥭🥭🥭', isCorrect: true },
      { label: '3 quả xoài', emoji: '🥭🥭🥭', isCorrect: false },
      { label: '2 quả xoài', emoji: '🥭🥭', isCorrect: false },
    ],
    hintText: 'Bé chỉ tay đếm từng quả xoài một nhé: 1, 2, 3, 4, 5!',
    encouragementText: 'Tuyệt vời! Bé đếm 5 quả xoài thật chính xác!',
    offlineExtension: 'Cô chuẩn bị trái cây nhựa hoặc trái cây thật trong góc phân vai để bé tập bày mâm quả.',
  },
  {
    id: 'tpl-2',
    label: 'Mẫu Khám phá STEM: Nước ấm làm tan đường nhanh hơn',
    category: 'stem',
    ageGroup: '5-6',
    topic: 'Khám phá nước và sự hòa tan',
    educationalGoal: 'Quan sát và dự đoán chất nào hòa tan được trong nước.',
    voiceInstruction: 'Khi pha nước chanh đường mát lành, chất nào sẽ tan biến vào trong nước nhỉ?',
    questionPrompt: 'Chất nào hòa tan được trong nước?',
    visualCueEmoji: '🍋💧',
    options: [
      { label: 'Đường trắng', emoji: '🧂', isCorrect: true },
      { label: 'Viên sỏi nhỏ', emoji: '🪨', isCorrect: false },
      { label: 'Hạt cúc áo', emoji: '🔘', isCorrect: false },
    ],
    hintText: 'Khi khuấy đều trong nước, đường sẽ tan ra tạo vị ngọt dịu đấy bé!',
    encouragementText: 'Nhà khoa học nhí dự đoán chính xác rồi!',
    offlineExtension: 'Tổ chức góc pha nước cam/nước chanh đường thực tế cho cả lớp cùng trải nghiệm.',
  },
  {
    id: 'tpl-3',
    label: 'Mẫu Kỹ năng sống: Chào hỏi lễ phép khi khách đến lớp',
    category: 'story',
    ageGroup: '3-4',
    topic: 'Giao tiếp lễ phép',
    educationalGoal: 'Hình thành thói quen chào hỏi vui vẻ, tự tin với người lớn và bạn bè.',
    voiceInstruction: 'Khi có cô giáo lớp bên cạnh sang thăm lớp mình, bé sẽ làm gì thật ngoan?',
    questionPrompt: 'Bé làm gì khi có cô giáo sang thăm lớp?',
    visualCueEmoji: '🏫😊',
    options: [
      { label: 'Khoanh tay mỉm cười chào cô', emoji: '🙌💛', isCorrect: true },
      { label: 'Quay lưng chạy trốn', emoji: '🏃', isCorrect: false },
    ],
    hintText: 'Một nụ cười tươi và lời chào lễ phép sẽ làm mọi người đều thật vui!',
    encouragementText: 'Bé thật lễ phép và đáng yêu quá!',
    offlineExtension: 'Luyện tập trò chơi đóng vai đón khách tại góc gia đình trong lớp.',
  },
];

// Screen-free home activities for "Gia đình cùng bé"
export interface HomeActivityIdea {
  id: string;
  title: string;
  emoji: string;
  ageGroups: AgeGroup[];
  duration: string;
  materials: string;
  steps: string;
  benefit: string;
}

export const FAMILY_OFFSCREEN_IDEAS: HomeActivityIdea[] = [
  {
    id: 'home-1',
    title: 'Đếm trái cây trong giỏ bếp',
    emoji: '🍎',
    ageGroups: ['3-4', '4-5', '5-6'],
    duration: '5 phút',
    materials: '3–10 quả trái cây có sẵn trên bàn bếp (táo, cam, chuối)',
    steps: 'Mời bé chạm tay đếm từng quả, so sánh nhóm quả nào nhiều hơn và chia đều cho từng thành viên trong nhà.',
    benefit: 'Hình thành biểu tượng số lượng và thao tác tách – gộp tự nhiên qua sinh hoạt hằng ngày.',
  },
  {
    id: 'home-2',
    title: 'Phụ mẹ phân loại quần áo và đôi tất',
    emoji: '🧦',
    ageGroups: ['3-4', '4-5', '5-6'],
    duration: '10 phút',
    materials: 'Rổ quần áo sạch vừa phơi khô',
    steps: 'Để bé tìm ghép những chiếc tất giống nhau thành từng đôi, tách nhóm áo của ba, áo của mẹ và áo của bé.',
    benefit: 'Rèn tư duy phân loại theo đặc điểm, phối hợp vận động tinh và tính tự lập.',
  },
  {
    id: 'home-3',
    title: 'Thám tử tìm hình dạng trong nhà',
    emoji: '🔍',
    ageGroups: ['3-4', '4-5'],
    duration: '8 phút',
    materials: 'Không cần chuẩn bị thêm',
    steps: 'Ba mẹ đọc tên một hình (hình tròn, hình vuông, hình chữ nhật) rồi cùng bé đi quanh phòng chạm vào 3 đồ vật có hình dạng đó.',
    benefit: 'Kết nối kiến thức hình học với thế giới đồ vật thật và tăng cường vận động.',
  },
  {
    id: 'home-4',
    title: 'Thí nghiệm Vật chìm – Vật nổi trong chậu nước',
    emoji: '⛵',
    ageGroups: ['3-4', '4-5', '5-6'],
    duration: '10 phút',
    materials: '1 chậu nước sạch, nắp chai nhựa, chiếc lá, thìa inox, mẩu cà rốt, chiếc khăn khô',
    steps: 'Trước khi thả từng vật, hỏi bé dự đoán "Nổi hay chìm?", sau đó thả nhẹ để bé tự quan sát và chia sẻ phát hiện.',
    benefit: 'Khơi gợi tư duy khoa học STEM: Quan sát – Dự đoán – Thử nghiệm cùng ba mẹ.',
  },
  {
    id: 'home-5',
    title: 'Kể chuyện sáng tạo trước khi đi ngủ',
    emoji: '🌙',
    ageGroups: ['3-4', '4-5', '5-6'],
    duration: '10 phút',
    materials: 'Một cuốn sách tranh hoặc 1 chú gấu bông của bé',
    steps: 'Ba mẹ kể mở đầu câu chuyện ngắn rồi dừng lại hỏi bé: "Con đoán xem bạn Thỏ sẽ làm gì tiếp theo?" để bé tự sáng tạo tiếp.',
    benefit: 'Phát triển vốn từ, trí tưởng tượng và sự gắn kết yêu thương gia đình.',
  },
  {
    id: 'home-6',
    title: 'Chăm sóc chậu cây xanh mỗi sáng',
    emoji: '🌱',
    ageGroups: ['3-4', '4-5', '5-6'],
    duration: '5 phút',
    materials: '1 chậu cây nhỏ hoặc cốc gieo hạt đậu xanh trên bông ẩm',
    steps: 'Mỗi sáng bé tự tưới một chút nước vừa đủ, đếm xem cây mọc thêm mấy chiếc lá mới và kể cho ba mẹ nghe.',
    benefit: 'Nuôi dưỡng tình yêu thiên nhiên, sự kiên nhẫn và kỹ năng quan sát tinh tế.',
  },
];
