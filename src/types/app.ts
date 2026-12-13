export type AgeGroup = '3-4' | '4-5' | '5-6';

export type DifficultyLevel = 'lam_quen' | 'kham_pha' | 'thu_suc';

export type WorldId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type DevDomain =
  | 'toan_hoc'
  | 'ngon_ngu'
  | 'tu_duy'
  | 'kham_pha_khoa_hoc'
  | 'nghe_thuat'
  | 'ky_nang_lop_mot';

export type SonCaMood =
  | 'chao'
  | 'doc_sach'
  | 'quan_sat'
  | 'suy_nghi'
  | 'khoa_hoc'
  | 've_tranh'
  | 'robot'
  | 'ke_chuyen'
  | 'dong_vien'
  | 'chuc_mung'
  | 'tam_biet';

/** Backward-compatible mood union mapped seamlessly by SonCaMascot */
export type ThoBongMood =
  | SonCaMood
  | 'mim_cuoi'
  | 'lang_nghe'
  | 'chi_dan'
  | 'vo_tay';

export type CertificateTemplateId =
  | 'bong_hoa_kham_pha'
  | 'ngoi_sao_sang_tao'
  | 'ban_nho_ham_hieu_biet'
  | 'hat_giong_tri_thuc'
  | 'canh_chim_kham_pha'
  | 'khu_vuon_truong_thanh';

export interface BrandColors {
  primary: string;
  gold: string;
  cream: string;
  pink: string;
  purple: string;
}

export interface BrandProfile {
  appName: string;
  appVietnameseTitle: string;
  tagline: string;
  philosophy: string;
  authorTitleName: string;
  authorShortName: string;
  authorMaterialLabel: string;
  schoolName: string;
  locality: string;
  localityInSentence: string;
  teacherCornerName: string;
  teacherCornerSubtitle: string;
  greetingSpeech: string;
  year: string;
  colors: BrandColors;
  customLogoDataUrl?: string;
  customMascotDataUrl?: string;
  teacherPortraitDataUrl?: string;
  teacherGreetingAudioUrl?: string;
  teacherInstructionAudioUrl?: string;
  teacherEncouragementAudioUrl?: string;
}

export type InteractionType =
  | 'tap_select' // 1. Chạm chọn hình ảnh / 9. Nghe & chọn / 10. Khác biệt / 11. Che khuất
  | 'touch_count' // 18. Chạm và đếm từng đối tượng / 19. Thêm hoặc bớt đồ vật
  | 'match_pairs' // 3. Nối các cặp tương ứng
  | 'sort_classify' // 2. Kéo thả đối tượng / 6. Phân loại đồ vật
  | 'sequence_order' // 7. Sắp xếp theo trình tự / 8. Hoàn thành quy luật
  | 'memory_game' // 4. Lật thẻ ghi nhớ / Ghi nhớ vị trí / Chuỗi hình ảnh & âm thanh
  | 'stem_lab' // 15. Tương tác với mô phỏng khoa học (5 bước)
  | 'storybook' // 17. Kể chuyện theo tranh tương tác
  | 'art_studio' // 13. Tô màu / 14. Vẽ tự do / Ghép hình học / Nét cơ bản / Nhạc cụ
  | 'robot_grid' // 16. Điều khiển robot không cần viết mã
  | 'maze_path' // 12. Tìm đường trong mê cung
  | 'hotspot_explore'; // 20. Khám phá tranh có điểm tương tác

export interface VisualOption {
  id: string;
  label: string;
  emoji: string;
  imageUrl?: string;
  colorHex?: string;
  speakText?: string;
  speakLang?: 'vi-VN' | 'en-US';
  isCorrect?: boolean;
  shapeSvg?: 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'cube' | 'sphere' | 'cylinder';
  scale?: number;
}

export interface TapSelectPayload {
  kind: 'tap_select';
  promptText: string;
  promptEmoji?: string;
  promptAudioText?: string;
  promptAudioLang?: 'vi-VN' | 'en-US';
  patternSequence?: { emoji: string; label?: string }[];
  options: VisualOption[];
  subType?: 'standard' | 'audio' | 'odd_one_out' | 'pattern' | 'shadow' | 'english';
}

export interface TouchCountPayload {
  kind: 'touch_count';
  mode: 'count_items' | 'add_remove';
  itemEmoji: string;
  itemName: string;
  sceneLabel: string;
  targetCount: number;
  initialCount?: number; // for add_remove
  totalDisplayed?: number; // for count_items (e.g., harvest targetCount apples from tree or count all)
  actionVerb: string; // e.g., "hái táo", "cho thỏ ăn cà rốt", "đếm chú cá"
}

export interface MatchPairItem {
  id: string;
  leftLabel: string;
  leftEmoji: string;
  rightLabel: string;
  rightEmoji: string;
  rightIsShadow?: boolean;
  speakWord?: string;
  speakLang?: 'vi-VN' | 'en-US';
}

export interface MatchPairsPayload {
  kind: 'match_pairs';
  pairs: MatchPairItem[];
}

export interface SortBucket {
  id: string;
  label: string;
  emoji: string;
  colorClass: string;
}

export interface SortItem {
  id: string;
  label: string;
  emoji: string;
  bucketId: string;
}

export interface SortClassifyPayload {
  kind: 'sort_classify';
  buckets: SortBucket[];
  items: SortItem[];
}

export interface SequenceStep {
  id: string;
  label: string;
  emoji: string;
  orderIndex: number;
}

export interface SequenceOrderPayload {
  kind: 'sequence_order';
  steps: SequenceStep[];
}

export interface MemoryGamePayload {
  kind: 'memory_game';
  variant: 'flip_pairs' | 'missing_item' | 'sequence_visual' | 'sequence_audio';
  items: { id: string; label: string; emoji: string; noteFreq?: number }[];
}

export type StemExperimentType =
  | 'sink_float'
  | 'magnet'
  | 'color_mix'
  | 'light_shadow'
  | 'dissolve'
  | 'air_wind'
  | 'sound_wave'
  | 'plant_growth'
  | 'weather'
  | 'build_bridge'
  | 'materials'
  | 'recycle';

export interface StemLabPayload {
  kind: 'stem_lab';
  experimentType: StemExperimentType;
  observePrompt: string;
  predictQuestion: string;
  predictOptions: { id: string; label: string; emoji: string; isCorrect: boolean }[];
  experimentItems: {
    id: string;
    label: string;
    emoji: string;
    property: string; // e.g. 'float' | 'sink', 'attract' | 'repel', 'dissolve' | 'stay', etc.
    explanation: string;
  }[];
  sharePrompt: string;
  applyPrompt: string;
  homeExperiment: string;
}

export interface StoryPage {
  sceneTitle: string;
  emojiScene: string;
  bgGradient: string;
  narration: string;
  interactiveCue?: string;
}

export interface StorybookPayload {
  kind: 'storybook';
  storyTitle: string;
  pages: StoryPage[];
  reflectionQuestion: string;
  reflectionOptions: VisualOption[];
}

export type ArtMode = 'free_draw' | 'color_fill' | 'stroke_trace' | 'shape_collage' | 'music_play';

export interface ArtStudioPayload {
  kind: 'art_studio';
  artMode: ArtMode;
  canvasTheme?: string;
  coloringTemplate?: 'house' | 'flower' | 'butterfly' | 'fish' | 'tree' | 'train';
  traceType?: 'vertical' | 'horizontal' | 'circle' | 'curved' | 'hook' | 'wave';
  traceLabel?: string;
  musicPrompt?: string;
}

export interface RobotGridPayload {
  kind: 'robot_grid';
  rows: number;
  cols: number;
  start: { r: number; c: number };
  goal: { r: number; c: number };
  goalEmoji: string;
  obstacles: { r: number; c: number; emoji: string }[];
  collectibles?: { r: number; c: number; emoji: string }[];
  initialBuggyProgram?: ('up' | 'down' | 'left' | 'right')[];
  hintSolution: ('up' | 'down' | 'left' | 'right')[];
  mode?: 'build' | 'debug';
}

export interface MazePathPayload {
  kind: 'maze_path';
  rows: number;
  cols: number;
  start: { r: number; c: number };
  goal: { r: number; c: number };
  characterEmoji: string;
  goalEmoji: string;
  walls: { r: number; c: number }[];
}

export interface HotspotPoint {
  id: string;
  xPercent: number;
  yPercent: number;
  emoji: string;
  title: string;
  fact: string;
}

export interface HotspotExplorePayload {
  kind: 'hotspot_explore';
  sceneTitle: string;
  sceneBackdrop: string; // pastel CSS gradient or image path
  hotspots: HotspotPoint[];
  checkQuestion: string;
  checkOptions: VisualOption[];
}

export type ActivityPayload =
  | TapSelectPayload
  | TouchCountPayload
  | MatchPairsPayload
  | SortClassifyPayload
  | SequenceOrderPayload
  | MemoryGamePayload
  | StemLabPayload
  | StorybookPayload
  | ArtStudioPayload
  | RobotGridPayload
  | MazePathPayload
  | HotspotExplorePayload;

export interface ActivityItem {
  id: string;
  title: string;
  worldId: WorldId;
  ageGroups: AgeGroup[];
  topic: string;
  domain: DevDomain;
  educationalGoal: string;
  difficulty: DifficultyLevel;
  interactionType: InteractionType;
  voiceInstruction: string;
  hintText: string;
  encouragementText: string;
  offlineExtension: string;
  adventureGroupId?: string; // for World 12 multi-stage adventures
  adventureStageNumber?: number;
  isCustom?: boolean;
  authorName?: string;
  customAudioDataUrl?: string;
  payload: ActivityPayload;
}

export interface WorldMeta {
  id: WorldId;
  name: string;
  shortName: string;
  symbolName: string;
  emoji: string;
  domain: DevDomain;
  tagline: string;
  bgSoft: string;
  borderSoft: string;
  accentBg: string;
  accentText: string;
  bannerImage?: string;
}

export type GardenRewardKind = 'la' | 'hoa' | 'buom' | 'qua' | 'nang' | 'giot_nuoc';

export interface GardenItem {
  id: string;
  kind: GardenRewardKind;
  activityTitle: string;
  earnedAt: string;
  xPercent: number;
  yPercent: number;
}

export interface ActivityRecord {
  id: string;
  activityId: string;
  activityTitle: string;
  worldId: WorldId;
  domain: DevDomain;
  completedAt: string;
  attempts: number;
  usedHint: boolean;
  supportLevel: 'tu_thuc_hien' | 'co_goi_y' | 'cung_co_kham_pha';
}

export interface ArtworkItem {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
  childId: string;
}

export interface TeacherObservation {
  id: string;
  childId: string;
  date: string;
  domain: DevDomain;
  context: 'tren_man_hinh' | 'hoat_dong_thuc_te';
  note: string;
  nextSuggestion: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatarEmoji: string;
  ageGroup: AgeGroup;
  preferredLevel: DifficultyLevel;
  autoAdaptLevel: boolean;
  records: ActivityRecord[];
  garden: GardenItem[];
  teacherNoteForFamily: string;
  isSample?: boolean;
}

export interface ActivityPlaylist {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  theme: string;
  activityIds: string[];
  realWorldStep: string;
  createdAt: string;
}

export interface InclusiveSettings {
  largeVisuals: boolean;
  fewerOptions: boolean;
  reduceMotion: boolean;
  speechRate: number; // 0.75 (chậm), 0.92 (vừa), 1.08 (nhanh)
  soundEnabled: boolean;
  musicEffectsEnabled: boolean;
  iconPriorityMode: boolean;
  tapInsteadOfDragHint: boolean;
}

export interface TeacherSettings {
  showEnglishWorld: boolean;
  screenTimeReminderMinutes: number; // 10, 15, 20, 30
  favoriteActivityIds: string[];
}

export interface AppState {
  activeChildId: string;
  children: ChildProfile[];
  artworks: ArtworkItem[];
  observations: TeacherObservation[];
  customActivities: ActivityItem[];
  playlists: ActivityPlaylist[];
  inclusive: InclusiveSettings;
  teacherSettings: TeacherSettings;
  brand: BrandProfile;
  hasSampleData: boolean;
}
