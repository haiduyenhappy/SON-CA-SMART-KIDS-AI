export type AgeGroup = '3-4' | '4-5' | '5-6';

export type DifficultyLevel = 'lam_quen' | 'kham_pha' | 'thu_suc';

export type WorldId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type ActiveSpace = 'welcome' | 'child' | 'teacher' | 'family' | 'about';

export type ChildSessionMode = 'linked' | 'guest';

export type AssignmentStatus = 'chua_kham_pha' | 'dang_kham_pha' | 'da_kham_pha';

export type AssessmentLevel = 'can_ho_tro' | 'dang_tien_bo' | 'tu_thuc_hien';

export type DevDomain =
  | 'toan_hoc'
  | 'ngon_ngu'
  | 'tu_duy'
  | 'kham_pha_khoa_hoc'
  | 'nghe_thuat'
  | 'ky_nang_lop_mot';

export type DevelopmentalArea8 =
  | 'nhan_thuc_toan_hoc'
  | 'phat_trien_ngon_ngu'
  | 'tu_duy_logic'
  | 'kha_nang_quan_sat'
  | 'kha_nang_ghi_nho'
  | 'kham_pha_khoa_hoc'
  | 'kha_nang_sang_tao'
  | 'tu_duy_trinh_tu_giai_quyet_van_de';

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
  | 'tap_select'
  | 'touch_count'
  | 'match_pairs'
  | 'sort_classify'
  | 'sequence_order'
  | 'memory_game'
  | 'stem_lab'
  | 'storybook'
  | 'art_studio'
  | 'robot_grid'
  | 'maze_path'
  | 'hotspot_explore';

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
  initialCount?: number;
  totalDisplayed?: number;
  actionVerb: string;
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
    property: string;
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
  sceneBackdrop: string;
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
  adventureGroupId?: string;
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

export interface ActivitySessionEvent {
  type: 'start' | 'attempt' | 'hint' | 'pause' | 'resume' | 'complete' | 'artwork_saved';
  at: string;
  detail: string;
}

export interface ActivitySessionRecord {
  id: string;
  childId: string;
  teacherUid?: string;
  assignmentId?: string;
  activityId: string;
  activityTitle: string;
  worldId: WorldId;
  domain: DevDomain;
  source: 'assigned' | 'self_selected';
  status: 'in_progress' | 'completed' | 'paused';
  attempts: number;
  hintsUsed: number;
  independenceLevel: AssessmentLevel;
  durationSec: number;
  events: ActivitySessionEvent[];
  startedAt: string;
  completedAt?: string;
  updatedAt: string;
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
  assignmentId?: string;
  source?: 'assigned' | 'self_selected';
  durationSec?: number;
}

export interface ArtworkItem {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
  childId: string;
  teacherUid?: string;
  activityId?: string;
  sharedWithFamily?: boolean;
}

export interface TeacherObservation {
  id: string;
  childId: string;
  teacherUid?: string;
  date: string;
  domain: DevDomain;
  context: 'tren_man_hinh' | 'hoat_dong_thuc_te';
  level?: AssessmentLevel;
  note: string;
  strengths?: string;
  practiceAreas?: string;
  interestNote?: string;
  cooperationNote?: string;
  persistenceNote?: string;
  nextSuggestion: string;
  artworkId?: string;
  sharedWithFamily?: boolean;
  createdAt?: string;
}

export interface AssignedActivity {
  id: string;
  batchId?: string;
  teacherUid?: string;
  childId: string;
  targetScope: 'class' | 'group' | 'child';
  groupName?: string;
  activityId: string;
  activityTitle: string;
  worldId: WorldId;
  topic: string;
  teacherNote: string;
  startDate: string;
  recommendedWindow: string;
  orderIndex: number;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PairingCodeRecord {
  code: string;
  childId: string;
  childNickname: string;
  childAvatar: string;
  ageGroup: AgeGroup;
  className: string;
  teacherUid: string;
  teacherName: string;
  revoked: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface CaregiverLinkRecord {
  id: string;
  parentUid: string;
  parentName: string;
  parentEmail: string;
  childId: string;
  teacherUid: string;
  pairingCode: string;
  relationship: string;
  revoked: boolean;
  createdAt: string;
}

export type FamilyMessageCategory =
  | 'loi_nhan_yeu_thuong'
  | 'dieu_be_da_lam_duoc'
  | 'goi_y_tai_nha'
  | 'hoat_dong_cung_gia_dinh'
  | 'loi_dong_vien'
  | 'trao_doi_tien_bo'
  | 'chia_se_tu_gia_dinh';

export interface FamilyMessageRecord {
  id: string;
  teacherUid?: string;
  childId: string;
  senderRole: 'teacher' | 'family';
  senderUid?: string;
  senderName: string;
  category: FamilyMessageCategory;
  content: string;
  relatedActivityId?: string;
  readByRecipient: boolean;
  createdAt: string;
}

export interface FamilyHomeLogRecord {
  id: string;
  teacherUid?: string;
  childId: string;
  parentUid?: string;
  parentName: string;
  activityTitle: string;
  worldId?: WorldId;
  completedAtHome: boolean;
  reflectionNote: string;
  createdAt: string;
}

export interface ChildProfile {
  id: string;
  teacherUid?: string;
  name: string;
  avatarEmoji: string;
  ageGroup: AgeGroup;
  className?: string;
  groupName?: string;
  archived?: boolean;
  preferredLevel: DifficultyLevel;
  autoAdaptLevel: boolean;
  records: ActivityRecord[];
  garden: GardenItem[];
  teacherNoteForFamily: string;
  isSample?: boolean;
  createdAt?: string;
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
  speechRate: number;
  soundEnabled: boolean;
  backgroundMusicEnabled: boolean;
  musicEffectsEnabled: boolean;
  voiceVolume: number;
  bgMusicVolume: number;
  iconPriorityMode: boolean;
  tapInsteadOfDragHint: boolean;
}

export interface TeacherSettings {
  showEnglishWorld: boolean;
  screenTimeReminderMinutes: number;
  favoriteActivityIds: string[];
}

export interface AppState {
  activeChildId: string;
  children: ChildProfile[];
  artworks: ArtworkItem[];
  observations: TeacherObservation[];
  customActivities: ActivityItem[];
  playlists: ActivityPlaylist[];
  assignments: AssignedActivity[];
  sessions: ActivitySessionRecord[];
  pairingCodes: PairingCodeRecord[];
  caregiverLinks: CaregiverLinkRecord[];
  messages: FamilyMessageRecord[];
  familyLogs: FamilyHomeLogRecord[];
  inclusive: InclusiveSettings;
  teacherSettings: TeacherSettings;
  brand: BrandProfile;
  hasSampleData: boolean;
}
