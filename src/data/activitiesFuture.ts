import type { ActivityItem, AgeGroup, DifficultyLevel } from '../types/app';

type Dir = 'up' | 'down' | 'left' | 'right';

// ============================================================================
// WORLD 10: ROBOT THÔNG THÁI (30 verified solvable unplugged coding puzzles)
// ============================================================================
const robotPuzzles: {
  id: string;
  title: string;
  topic: string;
  ages: AgeGroup[];
  diff: DifficultyLevel;
  rows: number;
  cols: number;
  start: { r: number; c: number };
  goal: { r: number; c: number };
  goalEmoji: string;
  obstacles: { r: number; c: number; emoji: string }[];
  collectibles?: { r: number; c: number; emoji: string }[];
  hintSolution: Dir[];
  mode?: 'build' | 'debug';
  initialBuggyProgram?: Dir[];
}[] = [
  // 1-6: Nhận biết phương hướng & bước đầu làm quen (3x3 / 3x4)
  { id: 'w10-robot-1', title: 'Robot đi thẳng tới Ngôi sao (2 bước phải)', topic: 'Điều khiển robot bằng mũi tên', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 1, c: 0 }, goal: { r: 1, c: 2 }, goalEmoji: '⭐', obstacles: [], hintSolution: ['right', 'right'] },
  { id: 'w10-robot-2', title: 'Robot đi xuống lấy Quả táo', topic: 'Nhận biết phương hướng', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 0, c: 1 }, goal: { r: 2, c: 1 }, goalEmoji: '🍎', obstacles: [], hintSolution: ['down', 'down'] },
  { id: 'w10-robot-3', title: 'Robot đi lên đón Cầu vồng', topic: 'Nhận biết phương hướng', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 2, c: 1 }, goal: { r: 0, c: 1 }, goalEmoji: '🌈', obstacles: [], hintSolution: ['up', 'up'] },
  { id: 'w10-robot-4', title: 'Robot sang trái lấy Cà rốt', topic: 'Nhận biết phương hướng', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 1, c: 2 }, goal: { r: 1, c: 0 }, goalEmoji: '🥕', obstacles: [], hintSolution: ['left', 'left'] },
  { id: 'w10-robot-5', title: 'Rẽ góc đầu tiên: Phải rồi Xuống', topic: 'Sắp xếp chuỗi hành động', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 0, c: 0 }, goal: { r: 1, c: 2 }, goalEmoji: '🎁', obstacles: [{ r: 1, c: 0, emoji: '🪨' }], hintSolution: ['right', 'right', 'down'] },
  { id: 'w10-robot-6', title: 'Rẽ góc xinh: Lên rồi Sang phải', topic: 'Sắp xếp chuỗi hành động', ages: ['3-4', '4-5'], diff: 'lam_quen', rows: 3, cols: 3, start: { r: 2, c: 0 }, goal: { r: 0, c: 1 }, goalEmoji: '🌻', obstacles: [{ r: 2, c: 1, emoji: '🌲' }], hintSolution: ['up', 'up', 'right'] },

  // 7-14: Tránh chướng ngại vật (4x4)
  { id: 'w10-robot-7', title: 'Vòng qua tảng đá tìm Kho báu', topic: 'Tránh chướng ngại vật', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 0, c: 3 }, goalEmoji: '💎', obstacles: [{ r: 0, c: 1, emoji: '🪨' }, { r: 0, c: 2, emoji: '🪨' }], hintSolution: ['down', 'right', 'right', 'right', 'up'] },
  { id: 'w10-robot-8', title: 'Đi qua rừng cây đến Ngôi nhà', topic: 'Tránh chướng ngại vật', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 3, c: 0 }, goal: { r: 0, c: 2 }, goalEmoji: '🏠', obstacles: [{ r: 2, c: 0, emoji: '🌲' }, { r: 1, c: 2, emoji: '🌲' }], hintSolution: ['right', 'up', 'up', 'up', 'right'] },
  { id: 'w10-robot-9', title: 'Tránh vũng nước đến Vườn hoa', topic: 'Tránh chướng ngại vật', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 0, c: 3 }, goal: { r: 3, c: 1 }, goalEmoji: '🌷', obstacles: [{ r: 1, c: 3, emoji: '💧' }, { r: 2, c: 2, emoji: '💧' }], hintSolution: ['left', 'left', 'down', 'down', 'down'] },
  { id: 'w10-robot-10', title: 'Đường chữ L tìm Chiếc bánh kem', topic: 'Tránh chướng ngại vật', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 3 }, goalEmoji: '🎂', obstacles: [{ r: 1, c: 1, emoji: '🚧' }, { r: 2, c: 2, emoji: '🚧' }], hintSolution: ['right', 'right', 'right', 'down', 'down', 'down'] },
  { id: 'w10-robot-11', title: 'Tìm nhiều cách giải đến Quả bóng', topic: 'Tìm nhiều cách giải quyết', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 2, c: 0 }, goal: { r: 0, c: 2 }, goalEmoji: '⚽', obstacles: [{ r: 1, c: 1, emoji: '🪨' }], hintSolution: ['up', 'up', 'right', 'right'] },
  { id: 'w10-robot-12', title: 'Tìm nhiều cách giải đến Cánh diều', topic: 'Tìm nhiều cách giải quyết', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 3, c: 3 }, goal: { r: 1, c: 1 }, goalEmoji: '🪁', obstacles: [{ r: 2, c: 2, emoji: '🌲' }], hintSolution: ['up', 'up', 'left', 'left'] },
  { id: 'w10-robot-13', title: 'Robot vượt hàng rào tới Hũ mật ong', topic: 'Tránh chướng ngại vật', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 0 }, goalEmoji: '🍯', obstacles: [{ r: 1, c: 0, emoji: '🧱' }, { r: 2, c: 0, emoji: '🧱' }], hintSolution: ['right', 'down', 'down', 'down', 'left'] },
  { id: 'w10-robot-14', title: 'Robot giúp Ong tìm tổ ấm', topic: 'Tránh chướng ngại vật', ages: ['5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 3, c: 1 }, goal: { r: 0, c: 3 }, goalEmoji: '🐝', obstacles: [{ r: 2, c: 1, emoji: '🪨' }, { r: 2, c: 2, emoji: '🪨' }, { r: 1, c: 3, emoji: '🪨' }], hintSolution: ['left', 'up', 'up', 'up', 'right', 'right', 'right'] },

  // 15-22: Thu thập đồ vật theo yêu cầu trước khi tới đích
  { id: 'w10-robot-15', title: 'Nhặt Ngôi sao rồi mở Hộp quà', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 1, c: 0 }, goal: { r: 1, c: 3 }, goalEmoji: '🎁', obstacles: [], collectibles: [{ r: 1, c: 1, emoji: '⭐' }], hintSolution: ['right', 'right', 'right'] },
  { id: 'w10-robot-16', title: 'Hái Hoa rồi tặng Mẹ', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 2, c: 0 }, goal: { r: 0, c: 2 }, goalEmoji: '❤️', obstacles: [{ r: 1, c: 1, emoji: '🪨' }], collectibles: [{ r: 0, c: 0, emoji: '🌷' }], hintSolution: ['up', 'up', 'right', 'right'] },
  { id: 'w10-robot-17', title: 'Nhặt Chìa khóa rồi mở Rương kho báu', topic: 'Tìm đường đến kho báu', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 3, c: 0 }, goal: { r: 0, c: 3 }, goalEmoji: '👑', obstacles: [{ r: 2, c: 1, emoji: '🌲' }, { r: 1, c: 2, emoji: '🌲' }], collectibles: [{ r: 3, c: 2, emoji: '🔑' }], hintSolution: ['right', 'right', 'right', 'up', 'up', 'up'] },
  { id: 'w10-robot-18', title: 'Thu gom 2 Chai nhựa vào Thùng tái chế', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 2, c: 2 }, goalEmoji: '♻️', obstacles: [{ r: 1, c: 0, emoji: '🪨' }], collectibles: [{ r: 0, c: 2, emoji: '🧴' }, { r: 1, c: 2, emoji: '🧴' }], hintSolution: ['right', 'right', 'down', 'down'] },
  { id: 'w10-robot-19', title: 'Hái 2 Quả táo về Giỏ mây', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 0, c: 3 }, goalEmoji: '🧺', obstacles: [{ r: 1, c: 2, emoji: '🌲' }], collectibles: [{ r: 0, c: 1, emoji: '🍎' }, { r: 0, c: 2, emoji: '🍎' }], hintSolution: ['right', 'right', 'right'] },
  { id: 'w10-robot-20', title: 'Thu thập 2 Củ cà rốt cho Thỏ Bông', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 4, cols: 4, start: { r: 3, c: 0 }, goal: { r: 1, c: 2 }, goalEmoji: '🐰', obstacles: [{ r: 2, c: 0, emoji: '🪨' }], collectibles: [{ r: 3, c: 2, emoji: '🥕' }, { r: 2, c: 2, emoji: '🥕' }], hintSolution: ['right', 'right', 'up', 'up'] },
  { id: 'w10-robot-21', title: 'Gom Sách và Bút vào Cặp lớp Một', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 1 }, goalEmoji: '🎒', obstacles: [{ r: 1, c: 1, emoji: '🪑' }], collectibles: [{ r: 1, c: 0, emoji: '📘' }, { r: 3, c: 0, emoji: '✏️' }], hintSolution: ['down', 'down', 'down', 'right'] },
  { id: 'w10-robot-22', title: 'Đón 2 Chú cá nhỏ về Ao sen', topic: 'Thu thập đồ vật theo yêu cầu', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 0, c: 3 }, goal: { r: 3, c: 0 }, goalEmoji: '🪷', obstacles: [{ r: 1, c: 2, emoji: '🪨' }, { r: 2, c: 1, emoji: '🪨' }], collectibles: [{ r: 0, c: 0, emoji: '🐟' }, { r: 2, c: 0, emoji: '🐟' }], hintSolution: ['left', 'left', 'left', 'down', 'down', 'down'] },

  // 23-30: Phát hiện và sửa lỗi (Debugging mode — prefilled buggy steps!)
  { id: 'w10-robot-23', title: 'Sửa lỗi cho Robot: Đang thiếu 1 bước sang phải!', topic: 'Phát hiện và sửa lỗi', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 3, cols: 4, start: { r: 1, c: 0 }, goal: { r: 1, c: 3 }, goalEmoji: '🌟', obstacles: [], mode: 'debug', initialBuggyProgram: ['right', 'right'], hintSolution: ['right', 'right', 'right'] },
  { id: 'w10-robot-24', title: 'Sửa lỗi cho Robot: Bị rẽ nhầm hướng lên!', topic: 'Phát hiện và sửa lỗi', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 3, cols: 3, start: { r: 0, c: 0 }, goal: { r: 2, c: 1 }, goalEmoji: '🍓', obstacles: [], mode: 'debug', initialBuggyProgram: ['right', 'up', 'down'], hintSolution: ['right', 'down', 'down'] },
  { id: 'w10-robot-25', title: 'Sửa lỗi cho Robot: Bị vướng tảng đá rồi!', topic: 'Phát hiện và sửa lỗi', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 1, c: 0 }, goal: { r: 1, c: 2 }, goalEmoji: '💎', obstacles: [{ r: 1, c: 1, emoji: '🪨' }], mode: 'debug', initialBuggyProgram: ['right', 'right'], hintSolution: ['down', 'right', 'right', 'up'] },
  { id: 'w10-robot-26', title: 'Sửa lỗi cho Robot: Đi quá đích một bước!', topic: 'Phát hiện và sửa lỗi', ages: ['4-5', '5-6'], diff: 'kham_pha', rows: 3, cols: 4, start: { r: 0, c: 0 }, goal: { r: 0, c: 2 }, goalEmoji: '🎈', obstacles: [], mode: 'debug', initialBuggyProgram: ['right', 'right', 'right'], hintSolution: ['right', 'right'] },
  { id: 'w10-robot-27', title: 'Sửa lỗi: Quên rẽ xuống hái Bông hoa', topic: 'Phát hiện và sửa lỗi', ages: ['5-6'], diff: 'thu_suc', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 2, c: 2 }, goalEmoji: '🌻', obstacles: [{ r: 1, c: 1, emoji: '🌲' }], mode: 'debug', initialBuggyProgram: ['right', 'right', 'down'], hintSolution: ['right', 'right', 'down', 'down'] },
  { id: 'w10-robot-28', title: 'Thử thách Kho báu 5x5: Vượt núi xanh', topic: 'Tìm đường đến kho báu', ages: ['5-6'], diff: 'thu_suc', rows: 5, cols: 5, start: { r: 4, c: 0 }, goal: { r: 0, c: 4 }, goalEmoji: '👑', obstacles: [{ r: 3, c: 0, emoji: '🪨' }, { r: 3, c: 1, emoji: '🪨' }, { r: 1, c: 2, emoji: '🌲' }, { r: 1, c: 3, emoji: '🌲' }], collectibles: [{ r: 4, c: 2, emoji: '⭐' }], hintSolution: ['right', 'right', 'right', 'right', 'up', 'up', 'up', 'up'] },
  { id: 'w10-robot-29', title: 'Thử thách Kho báu 5x5: Robot giải cứu Gấu con', topic: 'Tìm đường đến kho báu', ages: ['5-6'], diff: 'thu_suc', rows: 5, cols: 5, start: { r: 0, c: 0 }, goal: { r: 4, c: 4 }, goalEmoji: '🧸', obstacles: [{ r: 0, c: 2, emoji: '🌊' }, { r: 1, c: 2, emoji: '🌊' }, { r: 3, c: 1, emoji: '🌊' }, { r: 3, c: 2, emoji: '🌊' }], collectibles: [{ r: 2, c: 0, emoji: '🔑' }], hintSolution: ['down', 'down', 'right', 'right', 'right', 'right', 'down', 'down'] },
  { id: 'w10-robot-30', title: 'Thử thách Kho báu 5x5: Chuyến tàu sao sáng', topic: 'Tìm đường đến kho báu', ages: ['5-6'], diff: 'thu_suc', rows: 5, cols: 5, start: { r: 2, c: 0 }, goal: { r: 2, c: 4 }, goalEmoji: '🚀', obstacles: [{ r: 2, c: 1, emoji: '🪨' }, { r: 2, c: 2, emoji: '🪨' }, { r: 2, c: 3, emoji: '🪨' }], collectibles: [{ r: 1, c: 2, emoji: '⭐' }], hintSolution: ['up', 'right', 'right', 'right', 'right', 'down'] },
];

const robotActivities: ActivityItem[] = robotPuzzles.map((p): ActivityItem => ({
  id: p.id,
  title: p.title,
  worldId: 10,
  ageGroups: p.ages,
  topic: p.topic,
  domain: 'ky_nang_lop_mot',
  educationalGoal:
    p.mode === 'debug'
      ? 'Phát hiện bước lệnh chưa hợp lý và sửa lại chuỗi mũi tên để Robot về đích.'
      : 'Làm quen tư duy lập trình tuần tự, định hướng không gian và giải quyết nhiệm vụ.',
  difficulty: p.diff,
  interactionType: 'robot_grid',
  voiceInstruction:
    p.mode === 'debug'
      ? 'Bạn Robot đang đi chưa đúng đường rồi! Bé hãy kiểm tra hàng thẻ mũi tên, bỏ bước nhầm hoặc thêm bước đúng rồi bấm "Robot đi nào!" nhé!'
      : 'Bé hãy xếp các thẻ mũi tên vào hàng hướng dẫn rồi bấm "Robot đi nào!" để giúp Robot tới đích nhé!',
  hintText: 'Bé có thể bấm nút "Bé cần gợi ý" để xem Robot gợi ý đường đi an toàn nha!',
  encouragementText: 'Hoan hô kỹ sư nhí! Bạn Robot đã hoàn thành nhiệm vụ xuất sắc!',
  offlineExtension: 'Chơi trò "Robot và người chỉ đường" trên sàn nhà gạch ô vuông cùng ba mẹ: bước thẳng 2 bước, rẽ phải 1 bước!',
  payload: {
    kind: 'robot_grid',
    rows: p.rows,
    cols: p.cols,
    start: p.start,
    goal: p.goal,
    goalEmoji: p.goalEmoji,
    obstacles: p.obstacles,
    collectibles: p.collectibles,
    initialBuggyProgram: p.initialBuggyProgram,
    hintSolution: p.hintSolution,
    mode: p.mode ?? 'build',
  },
}));

// ============================================================================
// WORLD 11: HÀNH TRANG VÀO LỚP MỘT (30 readiness activities — NO Grade 1 acceleration!)
// ============================================================================
const gradeOneActivities: ActivityItem[] = [
  // Basic strokes tracing (6)
  ...[
    { id: 'w11-trace-1', title: 'Làm quen Nét sổ thẳng', traceType: 'vertical' as const, label: 'Nét sổ thẳng từ trên xuống dưới', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel },
    { id: 'w11-trace-2', title: 'Làm quen Nét nằm ngang', traceType: 'horizontal' as const, label: 'Nét nằm ngang từ trái sang phải', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel },
    { id: 'w11-trace-3', title: 'Làm quen Nét cong tròn khép kín', traceType: 'circle' as const, label: 'Nét cong tròn mềm mại', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel },
    { id: 'w11-trace-4', title: 'Làm quen Nét cong hở phải', traceType: 'curved' as const, label: 'Nét cong duyên dáng như vầng trăng', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel },
    { id: 'w11-trace-5', title: 'Làm quen Nét móc xuôi', traceType: 'hook' as const, label: 'Nét móc xuôi như chiếc móc dù', ages: ['5-6'] as AgeGroup[], diff: 'thu_suc' as DifficultyLevel },
    { id: 'w11-trace-6', title: 'Phối hợp tay mắt: Đường sóng lượn', traceType: 'wave' as const, label: 'Đường sóng lượn mềm mại như sóng biển', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel },
  ].map((t): ActivityItem => ({
    id: t.id,
    title: t.title,
    worldId: 11,
    ageGroups: t.ages,
    topic: 'Làm quen với các nét cơ bản',
    domain: 'ky_nang_lop_mot',
    educationalGoal: 'Rèn sự khéo léo của cổ tay, ngón tay và phối hợp tay – mắt trước khi vào lớp Một.',
    difficulty: t.diff,
    interactionType: 'art_studio',
    voiceInstruction: `Bé hãy tô nhẹ nhàng theo đường chấm mẫu để làm quen với ${t.label} nhé!`,
    hintText: 'Bé vẽ thong thả từ đầu mũi tên đi theo đường nét đứt nha!',
    encouragementText: 'Đôi tay của bé thật khéo léo và vững vàng!',
    offlineExtension: 'Cùng bé nặn đất sét thành các nét thẳng, nét ngang, nét cong để tăng sức mạnh ngón tay.',
    payload: { kind: 'art_studio', artMode: 'stroke_trace', traceType: t.traceType, traceLabel: t.label },
  })),

  // Packing backpack & organizing supplies (4 Sort/Classify)
  ...[
    {
      id: 'w11-pack-1',
      title: 'Bé tự xếp Cặp sách đi học thật gọn',
      ages: ['5-6', '4-5'] as AgeGroup[],
      diff: 'lam_quen' as DifficultyLevel,
      buckets: [
        { id: 'bag', label: 'Cho vào Cặp sách', emoji: '🎒', colorClass: 'bg-[#FCE7F3] border-[#F9A8D4]' },
        { id: 'home', label: 'Để ở nhà chơi', emoji: '🏡', colorClass: 'bg-[#FEF3C7] border-[#FCD34D]' },
      ],
      items: [
        { id: 'i1', label: 'Quyển sách', emoji: '📘', bucketId: 'bag' },
        { id: 'i2', label: 'Hộp bút chì', emoji: '✏️', bucketId: 'bag' },
        { id: 'i3', label: 'Gối ôm ngủ', emoji: '🛏️', bucketId: 'home' },
        { id: 'i4', label: 'Xe đồ chơi to', emoji: '🚒', bucketId: 'home' },
      ],
    },
    {
      id: 'w11-pack-2',
      title: 'Phân loại Đồ dùng học tập và Đồ dùng cá nhân',
      ages: ['5-6'] as AgeGroup[],
      diff: 'kham_pha' as DifficultyLevel,
      buckets: [
        { id: 'study', label: 'Góc học tập', emoji: '📚', colorClass: 'bg-[#E0E7FF] border-[#A5B4FC]' },
        { id: 'care', label: 'Đồ dùng cá nhân', emoji: '🧴', colorClass: 'bg-[#DCFCE7] border-[#86EFAC]' },
      ],
      items: [
        { id: 'i1', label: 'Thước kẻ', emoji: '📏', bucketId: 'study' },
        { id: 'i2', label: 'Bình nước uống', emoji: '🥤', bucketId: 'care' },
        { id: 'i3', label: 'Bút sáp màu', emoji: '🖍️', bucketId: 'study' },
        { id: 'i4', label: 'Khăn giấy sạch', emoji: '🧻', bucketId: 'care' },
      ],
    },
    {
      id: 'w11-pack-3',
      title: 'Gấp và phân loại Quần áo đi học',
      ages: ['4-5', '5-6'] as AgeGroup[],
      diff: 'kham_pha' as DifficultyLevel,
      buckets: [
        { id: 'wear', label: 'Trang phục đi học', emoji: '👕', colorClass: 'bg-[#E0F2FE] border-[#7DD3FC]' },
        { id: 'shoe', label: 'Giày dép và mũ', emoji: '👟', colorClass: 'bg-[#FFEDD5] border-[#FDBA74]' },
      ],
      items: [
        { id: 'i1', label: 'Áo đồng phục', emoji: '👕', bucketId: 'wear' },
        { id: 'i2', label: 'Đôi giày sạch', emoji: '👟', bucketId: 'shoe' },
        { id: 'i3', label: 'Chiếc quần gọn', emoji: '👖', bucketId: 'wear' },
        { id: 'i4', label: 'Mũ che nắng', emoji: '🧢', bucketId: 'shoe' },
      ],
    },
    {
      id: 'w11-pack-4',
      title: 'Sắp xếp ngăn nắp Bàn học của bé',
      ages: ['5-6'] as AgeGroup[],
      diff: 'thu_suc' as DifficultyLevel,
      buckets: [
        { id: 'box', label: 'Ống đựng bút', emoji: '🖍️', colorClass: 'bg-[#FEF9C3] border-[#FDE047]' },
        { id: 'shelf', label: 'Giá đựng sách', emoji: '📚', colorClass: 'bg-[#F3E8FF] border-[#D8B4FE]' },
      ],
      items: [
        { id: 'i1', label: 'Bút chì gỗ', emoji: '✏️', bucketId: 'box' },
        { id: 'i2', label: 'Truyện tranh', emoji: '📖', bucketId: 'shelf' },
        { id: 'i3', label: 'Bút màu', emoji: '🖌️', bucketId: 'box' },
        { id: 'i4', label: 'Vở tập tô', emoji: '📓', bucketId: 'shelf' },
      ],
    },
  ].map((s): ActivityItem => ({
    id: s.id,
    title: s.title,
    worldId: 11,
    ageGroups: s.ages,
    topic: 'Sắp xếp đồ dùng cá nhân',
    domain: 'ky_nang_lop_mot',
    educationalGoal: 'Hình thành tính tự lập, gọn gàng khi chuẩn bị đồ dùng cá nhân và góc học tập.',
    difficulty: s.diff,
    interactionType: 'sort_classify',
    voiceInstruction: 'Bé hãy xếp từng món đồ vào đúng vị trí thật gọn gàng nhé!',
    hintText: 'Bé chạm vào món đồ rồi chạm vào chiếc giỏ phù hợp nha.',
    encouragementText: 'Tuyệt vời! Bé thật tự lập và ngăn nắp, sẵn sàng vào lớp Một rồi!',
    offlineExtension: 'Tối nay bé tự tay chuẩn bị quần áo và ba lô cho ngày mai đi học nhé!',
    payload: { kind: 'sort_classify', buckets: s.buckets, items: s.items },
  })),

  // Explore Primary School Scene (2 Hotspot)
  {
    id: 'w11-explore-class',
    title: 'Khám phá Phòng học lớp Một sáng sủa',
    worldId: 11,
    ageGroups: ['5-6'],
    topic: 'Khám phá môi trường trường tiểu học',
    domain: 'ky_nang_lop_mot',
    educationalGoal: 'Giúp trẻ làm quen không gian phòng học tiểu học với tâm thế thoải mái, háo hức.',
    difficulty: 'kham_pha',
    interactionType: 'hotspot_explore',
    voiceInstruction: 'Mời bé bước vào tham quan phòng học lớp Một! Bé hãy chạm vào từng đồ vật để khám phá nhé!',
    hintText: 'Bé chạm vào chiếc bảng xanh, bộ bàn ghế và góc thư viện lớp học nhé!',
    encouragementText: 'Phòng học lớp Một thật thân thiện và gần gũi phải không bé!',
    offlineExtension: 'Cùng bé tập ngồi thẳng lưng trên bàn học ở nhà trong 5 phút thật thoải mái.',
    payload: {
      kind: 'hotspot_explore',
      sceneTitle: 'Phòng học lớp Một thân thiện',
      sceneBackdrop: 'linear-gradient(135deg, #FEF9C3 0%, #DCFCE7 55%, #E0F2FE 100%)',
      hotspots: [
        { id: 'c1', xPercent: 25, yPercent: 38, emoji: '🟩', title: 'Chiếc bảng xanh', fact: 'Cô giáo viết chữ đẹp và treo tranh minh họa lên chiếc bảng xanh phía trước lớp.' },
        { id: 'c2', xPercent: 52, yPercent: 58, emoji: '🪑', title: 'Bàn ghế ngay ngắn', fact: 'Mỗi bạn có một chỗ ngồi vừa vặn, lưng ngồi thẳng và mắt nhìn thoải mái.' },
        { id: 'c3', xPercent: 78, yPercent: 44, emoji: '📖', title: 'Góc sách thân thiện', fact: 'Giờ ra chơi bé có thể mượn những quyển truyện tranh thật hay cùng bạn đọc!' },
      ],
      checkQuestion: 'Khi ngồi vẽ hoặc xem sách tại bàn, tư thế nào tốt cho lưng và mắt của bé?',
      checkOptions: [
        { id: 'a', label: 'Ngồi thẳng lưng, mắt cách sách một khoảng vừa đủ', emoji: '🪑✨', isCorrect: true },
        { id: 'b', label: 'Nằm bò sát mặt xuống bàn', emoji: '😴', isCorrect: false },
      ],
    },
  },
  {
    id: 'w11-explore-book',
    title: 'Làm quen với Sách và Bút đúng cách',
    worldId: 11,
    ageGroups: ['4-5', '5-6'],
    topic: 'Làm quen với sách và bút',
    domain: 'ky_nang_lop_mot',
    educationalGoal: 'Biết cách mở sách từ phải sang trái (bìa trước), lật từng trang nhẹ nhàng và cầm bút thoải mái.',
    difficulty: 'lam_quen',
    interactionType: 'hotspot_explore',
    voiceInstruction: 'Chúng mình cùng làm quen với người bạn Sách và Bút chì nhé! Bé chạm vào từng điểm sáng nào!',
    hintText: 'Bé chạm đủ 3 điểm sáng để nghe mẹo giữ sách đẹp và cầm bút êm tay nhé!',
    encouragementText: 'Bé trân quý sách và bút thật ngoan!',
    offlineExtension: 'Đưa bé một quyển truyện tranh để bé tự thực hành lật từng trang nhẹ nhàng từ góc trang.',
    payload: {
      kind: 'hotspot_explore',
      sceneTitle: 'Người bạn Sách và Bút chì',
      sceneBackdrop: 'linear-gradient(135deg, #FFE4E6 0%, #FEF3C7 100%)',
      hotspots: [
        { id: 'b1', xPercent: 26, yPercent: 48, emoji: '📘', title: 'Mở sách nhẹ nhàng', fact: 'Bé đặt sách phẳng trên bàn, lật từng trang từ mép giấy để sách không bị quăn góc.' },
        { id: 'b2', xPercent: 52, yPercent: 44, emoji: '✏️', title: 'Cầm bút bằng 3 ngón tay', fact: 'Bé cầm bút thoải mái bằng ngón cái, ngón trỏ và đỡ nhẹ bằng ngón giữa nhé!' },
        { id: 'b3', xPercent: 76, yPercent: 54, emoji: '💡', title: 'Ánh sáng đầy đủ', fact: 'Xem sách ở nơi có ánh sáng dịu đầy đủ giúp đôi mắt bé luôn sáng khỏe!' },
      ],
      checkQuestion: 'Khi mở trang sách tranh, bé làm thế nào để sách luôn mới đẹp?',
      checkOptions: [
        { id: 'a', label: 'Lật nhẹ từng trang từ góc ngoài', emoji: '📖💛', isCorrect: true },
        { id: 'b', label: 'Gấp mạnh và kéo rách mép giấy', emoji: '🚫', isCorrect: false },
      ],
    },
  },

  // 18 Social-emotional, listening, confidence, cooperation & routine readiness activities
  ...[
    { id: 'w11-q-1', topic: 'Tự tin trình bày ý kiến', title: 'Giới thiệu bản thân thật tự tin', ages: ['5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Ngày đầu gặp cô giáo mới và các bạn, bé giới thiệu bản thân thế nào cho thật tự tin?', emoji: '🎤😊', opts: [{ id: 'a', label: 'Mỉm cười nhìn mọi người và nói rõ tên, sở thích của mình', emoji: '🌟', isCorrect: true }, { id: 'b', label: 'Úp mặt vào tường không trả lời', emoji: '🙈', isCorrect: false }] },
    { id: 'w11-q-2', topic: 'Lắng nghe và thực hiện yêu cầu', title: 'Khi cô giáo đang hướng dẫn trò chơi', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Khi cô giáo đang giải thích cách chơi, bé làm gì để hiểu thật rõ?', emoji: '👩‍🏫', opts: [{ id: 'a', label: 'Nhìn về phía cô và chăm chú lắng nghe', emoji: '👂✨', isCorrect: true }, { id: 'b', label: 'Nói chuyện thật to át tiếng cô', emoji: '📢', isCorrect: false }] },
    { id: 'w11-q-3', topic: 'Hợp tác cùng bạn', title: 'Cùng bạn hoàn thành bức tranh chung', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Nhóm của bé có 3 bạn cùng tô một bức tranh lớn. Cách làm nào vui nhất?', emoji: '🎨🤝', opts: [{ id: 'a', label: 'Chia nhau mỗi bạn tô một góc rồi khen tranh nhau', emoji: '🌈', isCorrect: true }, { id: 'b', label: 'Giữ hết bút màu chỉ tự tô một mình', emoji: '🙅', isCorrect: false }] },
    { id: 'w11-q-4', topic: 'Kỹ năng tự phục vụ', title: 'Khi bé muốn đi vệ sinh trong giờ học', ages: ['5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Nếu trong giờ học bé muốn xin phép ra ngoài đi vệ sinh, bé nên làm gì?', emoji: '🙋', opts: [{ id: 'a', label: 'Giơ tay lễ phép nói nhỏ xin phép cô giáo', emoji: '🙋‍♀️✅', isCorrect: true }, { id: 'b', label: 'Nhịn mãi đến lúc khó chịu không dám nói', emoji: '😟', isCorrect: false }] },
    { id: 'w11-q-5', topic: 'Nhận biết chữ cái', title: 'Nhận ra chữ cái trong tên gọi quen thuộc', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Trong từ "BÉ NGOAN", chữ cái đứng đầu tiên là chữ gì nhỉ?', emoji: '🏷️', opts: [{ id: 'a', label: 'Chữ B', emoji: 'B', isCorrect: true }, { id: 'b', label: 'Chữ O', emoji: 'O', isCorrect: false }, { id: 'c', label: 'Chữ M', emoji: 'M', isCorrect: false }] },
    { id: 'w11-q-6', topic: 'Nhận biết chữ số', title: 'Tìm số phòng lớp Một của bé', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Lớp của bé ở phòng số 1A. Biển phòng nào có chữ số 1?', emoji: '🚪', opts: [{ id: 'a', label: 'Phòng 1A', emoji: '1️⃣', isCorrect: true }, { id: 'b', label: 'Phòng 5B', emoji: '5️⃣', isCorrect: false }, { id: 'c', label: 'Phòng 8C', emoji: '8️⃣', isCorrect: false }] },
    { id: 'w11-q-7', topic: 'Kỹ năng an toàn', title: 'Nhớ tên ba mẹ khi cần trợ giúp', ages: ['5-6'] as AgeGroup[], diff: 'thu_suc' as DifficultyLevel, prompt: 'Nếu chẳng may bị lạc ở siêu thị, bé cần tìm ai để nhờ giúp đỡ an toàn nhất?', emoji: '🏬', opts: [{ id: 'a', label: 'Cô chú bảo vệ hoặc nhân viên mặc đồng phục', emoji: '👮✨', isCorrect: true }, { id: 'b', label: 'Đi theo người lạ ra tận ngoài đường', emoji: '🚫', isCorrect: false }] },
    { id: 'w11-q-8', topic: 'Hợp tác cùng bạn', title: 'Xếp hàng uống nước và rửa tay', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Giờ ra chơi có nhiều bạn cùng chờ lấy nước uống. Bé làm gì cho văn minh?', emoji: '🚰', opts: [{ id: 'a', label: 'Đứng xếp hàng ngay ngắn chờ tới lượt', emoji: '👫✅', isCorrect: true }, { id: 'b', label: 'Xô đẩy chen lên trước đầu hàng', emoji: '🙅', isCorrect: false }] },
    { id: 'w11-q-9', topic: 'Tự tin trình bày ý kiến', title: 'Khi bé chưa hiểu câu hỏi của cô', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Nếu bé nghe chưa rõ yêu cầu của cô giáo, bé nên làm gì?', emoji: '🤔', opts: [{ id: 'a', label: 'Mạnh dạn giơ tay hỏi: "Thưa cô, cô hướng dẫn lại giúp con ạ!"', emoji: '🙋💛', isCorrect: true }, { id: 'b', label: 'Ngồi im lo lắng không dám hỏi', emoji: '😔', isCorrect: false }] },
    { id: 'w11-q-10', topic: 'Khám phá môi trường trường tiểu học', title: 'Thư viện xanh ở trường tiểu học', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Khi vào thư viện đọc sách cùng các bạn, bé cần giữ điều gì?', emoji: '📚', opts: [{ id: 'a', label: 'Đi nhẹ, nói khẽ để mọi người cùng đọc vui', emoji: '🤫📖', isCorrect: true }, { id: 'b', label: 'Chạy đuổi nhau reo hò thật to', emoji: '🏃', isCorrect: false }] },
    { id: 'w11-q-11', topic: 'Phối hợp tay và mắt', title: 'Cắt dán thủ công an toàn', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Khi dùng kéo đầu tròn cắt giấy thủ công, bé chú ý điều gì để an toàn?', emoji: '✂️', opts: [{ id: 'a', label: 'Ngồi ngay ngắn tại bàn và không chĩa kéo về phía bạn', emoji: '✅💛', isCorrect: true }, { id: 'b', label: 'Vừa cầm kéo vừa chạy khắp lớp', emoji: '🚫', isCorrect: false }] },
    { id: 'w11-q-12', topic: 'Thói quen buổi sáng', title: 'Đi ngủ sớm để sáng dậy khỏe khoắn', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Để sáng mai thức dậy đúng giờ đến trường thật tươi tỉnh, buổi tối bé nên làm gì?', emoji: '🌙', opts: [{ id: 'a', label: 'Nghe truyện ngắn rồi đi ngủ sớm đúng giờ', emoji: '😴⭐', isCorrect: true }, { id: 'b', label: 'Xem màn hình thật khuya', emoji: '📱', isCorrect: false }] },
    { id: 'w11-q-13', topic: 'Kỹ năng tự phục vụ', title: 'Giữ gìn chiếc bình nước cá nhân', ages: ['4-5', '5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Sau khi uống nước xong, bé làm gì với chiếc bình nước của mình?', emoji: '🥤', opts: [{ id: 'a', label: 'Đậy nắp kín và cất vào ngăn bên hông cặp', emoji: '🎒💧', isCorrect: true }, { id: 'b', label: 'Đặt mở nắp giữa lối đi', emoji: '💦', isCorrect: false }] },
    { id: 'w11-q-14', topic: 'Hợp tác cùng bạn', title: 'Chia sẻ niềm vui khi bạn trả lời đúng', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Khi bạn cùng bàn vừa kể xong một câu chuyện rất hay trước lớp, bé làm gì?', emoji: '👏', opts: [{ id: 'a', label: 'Vỗ tay chúc mừng và mỉm cười với bạn', emoji: '👏😊', isCorrect: true }, { id: 'b', label: 'Quay đi không nghe bạn nói', emoji: '🙈', isCorrect: false }] },
    { id: 'w11-q-15', topic: 'Lắng nghe và thực hiện yêu cầu', title: 'Thực hiện yêu cầu 2 bước của cô', ages: ['5-6'] as AgeGroup[], diff: 'thu_suc' as DifficultyLevel, prompt: 'Cô dặn: "Các con cất bút màu vào hộp rồi ra sân xếp hàng nhé!". Bé làm việc nào trước?', emoji: '🖍️➡️👫', opts: [{ id: 'a', label: 'Cất bút màu vào hộp trước rồi mới ra xếp hàng', emoji: '1️⃣2️⃣', isCorrect: true }, { id: 'b', label: 'Bỏ bút trên bàn chạy thẳng ra sân', emoji: '🏃', isCorrect: false }] },
    { id: 'w11-q-16', topic: 'Tự tin trình bày ý kiến', title: 'Dũng cảm thử điều mới', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Nếu gặp một trò chơi mới hơi khó một chút, bé sẽ tự nhủ điều gì?', emoji: '💪🌟', opts: [{ id: 'a', label: 'Mình cứ bình tĩnh thử từng bước, rồi sẽ làm được!', emoji: '🌱✨', isCorrect: true }, { id: 'b', label: 'Khó quá mình bỏ cuộc luôn', emoji: '😔', isCorrect: false }] },
    { id: 'w11-q-17', topic: 'Khám phá môi trường trường tiểu học', title: 'Giờ ra chơi vận động khỏe mạnh', ages: ['5-6'] as AgeGroup[], diff: 'lam_quen' as DifficultyLevel, prompt: 'Giờ ra chơi giữa các tiết học, hoạt động nào giúp bé vui khỏe và kết bạn?', emoji: '☀️🏫', opts: [{ id: 'a', label: 'Chơi trò chơi nhẹ nhàng cùng bạn dưới bóng cây mát', emoji: '🤸🤝', isCorrect: true }, { id: 'b', label: 'Leo trèo lên lan can nguy hiểm', emoji: '🚫', isCorrect: false }] },
    { id: 'w11-q-18', topic: 'Sắp xếp đồ dùng cá nhân', title: 'Nhận biết nhãn tên trên đồ dùng của bé', ages: ['5-6'] as AgeGroup[], diff: 'kham_pha' as DifficultyLevel, prompt: 'Vì sao ba mẹ dán nhãn tên và biểu tượng nhỏ lên cặp sách và bình nước của bé?', emoji: '🏷️🎒', opts: [{ id: 'a', label: 'Để bé dễ nhận ra đồ dùng của mình, không bị nhầm với bạn', emoji: '✅💛', isCorrect: true }, { id: 'b', label: 'Để giấu đồ không ai tìm thấy', emoji: '🙈', isCorrect: false }] },
  ].map((q): ActivityItem => ({
    id: q.id,
    title: q.title,
    worldId: 11,
    ageGroups: q.ages,
    topic: q.topic,
    domain: 'ky_nang_lop_mot',
    educationalGoal: 'Chuẩn bị tâm thế tích cực, kỹ năng tự lập, lắng nghe và tự tin bước vào lớp Một.',
    difficulty: q.diff,
    interactionType: 'tap_select',
    voiceInstruction: q.prompt,
    hintText: 'Bé hãy chọn cách làm thật tự tin, lịch sự và an toàn nhé!',
    encouragementText: 'Hoan hô! Bé đã thật sẵn sàng và tự tin bước vào lớp Một rồi!',
    offlineExtension: 'Cùng bé thực hành tình huống nhỏ này qua trò chơi đóng vai vui vẻ tại nhà.',
    payload: { kind: 'tap_select', promptText: q.prompt, promptEmoji: q.emoji, options: q.opts },
  })),
];

// ============================================================================
// WORLD 12: HÀNH TRÌNH KHÁM PHÁ KỲ DIỆU (10 integrated adventures × 3 connected stages = 30 activities)
// ============================================================================
export const ADVENTURE_META = [
  { id: 'adv-1', title: '1. Bé đi siêu thị', emoji: '🛒', summary: 'Giúp Sơn Ca chọn trái cây đủ số lượng, phân loại đồ dùng và xếp hàng lịch sự.' },
  { id: 'adv-2', title: '2. Giải cứu khu rừng xanh', emoji: '🌳', summary: 'Nhặt đồ tái chế, tưới cây con lớn lên và dẫn bạn Sóc về tổ an toàn.' },
  { id: 'adv-3', title: '3. Xây ngôi nhà mơ ước', emoji: '🏡', summary: 'Chọn hình khối vững chắc, lắp cầu gỗ và trang trí sắc màu ấm áp.' },
  { id: 'adv-4', title: '4. Khám phá đại dương', emoji: '🐳', summary: 'Ngắm các bạn biển xanh, đếm đàn cá nhỏ và giữ bãi biển trong lành.' },
  { id: 'adv-5', title: '5. Robot tìm kho báu', emoji: '🤖', summary: 'Giải mã quy luật, điều khiển Robot tránh đá và mở rương sách quý.' },
  { id: 'adv-6', title: '6. Bé làm nông dân', emoji: '🌾', summary: 'Gieo hạt đậu, thu hoạch cà rốt đủ số lượng và trân quý hạt gạo thơm.' },
  { id: 'adv-7', title: '7. Chuyến tàu đến trường tiểu học', emoji: '🚂', summary: 'Chuẩn bị cặp sách, làm quen chữ cái và tự tin chào đón bạn mới.' },
  { id: 'adv-8', title: '8. Nhà phát minh tí hon', emoji: '🔬', summary: 'Thử nghiệm vật nổi, nam châm kỳ diệu và sáng tạo đồ chơi tái chế.' },
  { id: 'adv-9', title: '9. Bé khám phá quê hương', emoji: '🇻🇳', summary: 'Ngắm hoa sen, lũy tre xanh, nghe truyện đồng lúa và vẽ tranh quê hương.' },
  { id: 'adv-10', title: '10. Lễ hội sắc màu', emoji: '🎨', summary: 'Pha màu cầu vồng, ghép họa tiết cờ hoa và chơi đàn gỗ mừng lễ hội.' },
];

const adventureActivities: ActivityItem[] = [
  // Adventure 1: Bé đi siêu thị
  {
    id: 'w12-adv1-s1', adventureGroupId: 'adv-1', adventureStageNumber: 1,
    title: 'Bé đi siêu thị – Chặng 1: Chọn đủ 4 quả cam tươi',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '1. Bé đi siêu thị', domain: 'toan_hoc',
    educationalGoal: 'Tích hợp đếm số lượng trong bối cảnh đi siêu thị cùng gia đình.',
    difficulty: 'lam_quen', interactionType: 'touch_count',
    voiceInstruction: 'Chào mừng bé đến siêu thị! Mẹ nhờ Sơn Ca mua 4 quả cam tươi. Bé chạm đếm đủ 4 quả cam vào giỏ nhé!',
    hintText: 'Bé chạm từng quả cam và đếm to 1, 2, 3, 4 nhé!',
    encouragementText: 'Giỏi quá! Mình đã có 4 quả cam ngọt lành, cùng sang quầy tiếp theo nào!',
    offlineExtension: 'Lần tới đi chợ cùng ba mẹ, để bé tự tay chọn và đếm 3-4 quả trái cây.',
    payload: { kind: 'touch_count', mode: 'count_items', itemEmoji: '🍊', itemName: 'quả cam', sceneLabel: 'Quầy trái cây siêu thị', targetCount: 4, totalDisplayed: 6, actionVerb: 'chọn cam' },
  },
  {
    id: 'w12-adv1-s2', adventureGroupId: 'adv-1', adventureStageNumber: 2,
    title: 'Bé đi siêu thị – Chặng 2: Xếp Thực phẩm và Đồ dùng đúng giỏ',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '1. Bé đi siêu thị', domain: 'tu_duy',
    educationalGoal: 'Phân loại hàng hóa theo nhóm công dụng khi mua sắm.',
    difficulty: 'kham_pha', interactionType: 'sort_classify',
    voiceInstruction: 'Để đồ ăn luôn sạch sẽ, bé hãy xếp Thực phẩm vào giỏ xanh và Đồ dùng vào giỏ vàng nhé!',
    hintText: 'Sữa và bánh mì là thực phẩm; bàn chải và xà phòng là đồ dùng nhé!',
    encouragementText: 'Tuyệt vời! Hai chiếc giỏ siêu thị gọn gàng quá!',
    offlineExtension: 'Khi mua đồ về nhà, nhờ bé phụ phân loại đồ để tủ lạnh và đồ để phòng tắm.',
    payload: {
      kind: 'sort_classify',
      buckets: [
        { id: 'food', label: 'Giỏ Thực phẩm', emoji: '🥖', colorClass: 'bg-[#DCFCE7] border-[#86EFAC]' },
        { id: 'item', label: 'Giỏ Đồ dùng', emoji: '🧼', colorClass: 'bg-[#FEF3C7] border-[#FDE68A]' },
      ],
      items: [
        { id: 'f1', label: 'Hộp sữa tươi', emoji: '🥛', bucketId: 'food' },
        { id: 'u1', label: 'Xà phòng thơm', emoji: '🧼', bucketId: 'item' },
        { id: 'f2', label: 'Ổ bánh mì', emoji: '🥐', bucketId: 'food' },
        { id: 'u2', label: 'Bàn chải răng', emoji: '🪥', bucketId: 'item' },
      ],
    },
  },
  {
    id: 'w12-adv1-s3', adventureGroupId: 'adv-1', adventureStageNumber: 3,
    title: 'Bé đi siêu thị – Chặng 3: Xếp hàng thanh toán lịch sự',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '1. Bé đi siêu thị', domain: 'ky_nang_lop_mot',
    educationalGoal: 'Rèn kỹ năng giao tiếp văn minh nơi công cộng.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Đến quầy tính tiền có vài cô chú đang chờ. Bé và Sơn Ca nên làm gì thật lịch sự nhỉ?',
    hintText: 'Xếp hàng chờ tới lượt và mỉm cười cảm ơn cô thu ngân là tuyệt nhất!',
    encouragementText: 'Chúc mừng bé hoàn thành chuyến phiêu lưu Bé đi siêu thị thật đáng yêu!',
    offlineExtension: 'Chơi trò "Siêu thị mini tại nhà" với các món đồ có sẵn trong phòng khách.',
    payload: {
      kind: 'tap_select',
      promptText: 'Ở quầy thanh toán siêu thị, bé chọn cách ứng xử nào?',
      promptEmoji: '🛒😊',
      options: [
        { id: 'a', label: 'Xếp hàng chờ tới lượt và cảm ơn cô thu ngân', emoji: '🤝💛', isCorrect: true },
        { id: 'b', label: 'Đẩy xe chen lên trước mọi người', emoji: '🙅', isCorrect: false },
      ],
    },
  },

  // Adventure 2: Giải cứu khu rừng xanh
  {
    id: 'w12-adv2-s1', adventureGroupId: 'adv-2', adventureStageNumber: 1,
    title: 'Giải cứu khu rừng – Chặng 1: Thu gom đồ tái chế sạch rừng',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '2. Giải cứu khu rừng xanh', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Phân loại rác bảo vệ rừng xanh và hệ sinh thái.',
    difficulty: 'kham_pha', interactionType: 'sort_classify',
    voiceInstruction: 'Khu rừng xanh cần chúng mình giúp dọn sạch! Bé phân loại chai hộp tái chế và lá cây khô nhé!',
    hintText: 'Chai nhựa và lon giấy vào thùng tái chế; lá khô và vỏ quả vào hố ủ phân xanh!',
    encouragementText: 'Khu rừng xanh sạch bóng rồi! Sang chặng 2 trồng cây thôi!',
    offlineExtension: 'Cùng bé nhặt lá khô trong sân nhà bỏ gọn vào gốc cây.',
    payload: {
      kind: 'sort_classify',
      buckets: [
        { id: 'rec', label: 'Thùng Tái chế', emoji: '♻️', colorClass: 'bg-[#E0F2FE] border-[#7DD3FC]' },
        { id: 'nat', label: 'Góc ủ phân thiên nhiên', emoji: '🍂', colorClass: 'bg-[#DCFCE7] border-[#86EFAC]' },
      ],
      items: [
        { id: '1', label: 'Chai nhựa', emoji: '🧴', bucketId: 'rec' },
        { id: '2', label: 'Lá cây rụng', emoji: '🍂', bucketId: 'nat' },
        { id: '3', label: 'Hộp giấy', emoji: '📦', bucketId: 'rec' },
        { id: '4', label: 'Vỏ chuối', emoji: '🍌', bucketId: 'nat' },
      ],
    },
  },
  {
    id: 'w12-adv2-s2', adventureGroupId: 'adv-2', adventureStageNumber: 2,
    title: 'Giải cứu khu rừng – Chặng 2: Trồng 5 cây non xanh mướt',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '2. Giải cứu khu rừng xanh', domain: 'toan_hoc',
    educationalGoal: 'Đếm số lượng 5 kết hợp ý thức trồng cây gây rừng.',
    difficulty: 'lam_quen', interactionType: 'touch_count',
    voiceInstruction: 'Chúng mình cùng chạm trồng đủ 5 cây non lên ngọn đồi nhé!',
    hintText: 'Mỗi lần chạm là một mầm xanh vươn lên đấy bé ơi!',
    encouragementText: '5 cây xanh non đang đón nắng thật tươi!',
    offlineExtension: 'Cùng ba mẹ trồng một cây rau thơm hoặc cây hoa nhỏ ngoài ban công.',
    payload: { kind: 'touch_count', mode: 'count_items', itemEmoji: '🌱', itemName: 'cây non', sceneLabel: 'Đồi xanh hy vọng', targetCount: 5, totalDisplayed: 6, actionVerb: 'trồng cây' },
  },
  {
    id: 'w12-adv2-s3', adventureGroupId: 'adv-2', adventureStageNumber: 3,
    title: 'Giải cứu khu rừng – Chặng 3: Dẫn bạn Sóc Nâu về tổ',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '2. Giải cứu khu rừng xanh', domain: 'tu_duy',
    educationalGoal: 'Định hướng mê cung giúp nhân vật về nhà an toàn.',
    difficulty: 'kham_pha', interactionType: 'maze_path',
    voiceInstruction: 'Bạn Sóc Nâu đang tìm đường về tổ cây sồi. Bé giúp Sóc vượt qua mê cung rừng xanh nhé!',
    hintText: 'Bé chạm từng ô xanh kế bên để dẫn Sóc Nâu tránh tảng đá nha!',
    encouragementText: 'Chúc mừng chiến sĩ bảo vệ rừng xanh hoàn thành chuyến phiêu lưu!',
    offlineExtension: 'Kể cho ba mẹ nghe 2 việc làm nhỏ giúp bảo vệ cây xanh quanh nhà.',
    payload: { kind: 'maze_path', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 3 }, characterEmoji: '🐿️', goalEmoji: '🌳', walls: [{ r: 0, c: 1 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 1, c: 3 }] },
  },

  // Adventure 3: Xây ngôi nhà mơ ước
  {
    id: 'w12-adv3-s1', adventureGroupId: 'adv-3', adventureStageNumber: 1,
    title: 'Ngôi nhà mơ ước – Chặng 1: Chọn hình học làm Mái và Thân nhà',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '3. Xây ngôi nhà mơ ước', domain: 'toan_hoc',
    educationalGoal: 'Nhận biết hình tam giác và hình vuông trong kiến trúc ngôi nhà.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Kiến trúc sư nhí ơi! Hình nào có 3 cạnh nhọn đẹp mắt dùng làm mái nhà che mưa nắng nhỉ?',
    hintText: 'Mái nhà nghiêng hai bên cho nước mưa chảy xuống giống Hình tam giác đấy!',
    encouragementText: 'Chuẩn luôn! Chiếc mái nhà hình tam giác thật vững vàng!',
    offlineExtension: 'Dùng các khối gỗ hoặc hộp giấy nhỏ xếp thành ngôi nhà mơ ước trên thảm chơi.',
    payload: {
      kind: 'tap_select',
      promptText: 'Chọn hình phù hợp làm mái ngôi nhà nhé!',
      options: [
        { id: 't', label: 'Hình tam giác', emoji: '🔺', shapeSvg: 'triangle', isCorrect: true },
        { id: 'c', label: 'Hình tròn', emoji: '🟠', shapeSvg: 'circle', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv3-s2', adventureGroupId: 'adv-3', adventureStageNumber: 2,
    title: 'Ngôi nhà mơ ước – Chặng 2: Ghép tranh Ngôi nhà từ hình học',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '3. Xây ngôi nhà mơ ước', domain: 'nghe_thuat',
    educationalGoal: 'Sáng tạo không gian sống bằng các mảng hình học đầy màu sắc.',
    difficulty: 'kham_pha', interactionType: 'art_studio',
    voiceInstruction: 'Bây giờ bé tự tay ghép các hình học tạo nên Ngôi nhà mơ ước có vườn hoa và mặt trời nhé!',
    hintText: 'Bé chạm vào các hình màu để đặt lên bảng sáng tạo rồi bấm Hoàn thành nha!',
    encouragementText: 'Ngôi nhà mơ ước của kiến trúc sư nhí đẹp tuyệt vời!',
    offlineExtension: 'Vẽ hoặc cắt dán ngôi nhà mơ ước của bé trên tờ giấy A4.',
    payload: { kind: 'art_studio', artMode: 'shape_collage', canvasTheme: 'Ngôi nhà mơ ước của bé' },
  },
  {
    id: 'w12-adv3-s3', adventureGroupId: 'adv-3', adventureStageNumber: 3,
    title: 'Ngôi nhà mơ ước – Chặng 3: Tô màu hoàn thiện Ngôi nhà',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '3. Xây ngôi nhà mơ ước', domain: 'nghe_thuat',
    educationalGoal: 'Phối màu ấm áp cho sản phẩm sáng tạo.',
    difficulty: 'lam_quen', interactionType: 'art_studio',
    voiceInstruction: 'Mình cùng tô màu thật tươi sáng cho ngôi nhà mới hoàn thành nào!',
    hintText: 'Bé chọn màu thích nhất rồi chạm vào mái nhà, tường và cửa sổ nhé!',
    encouragementText: 'Chúc mừng bé hoàn thành chuyến phiêu lưu Xây ngôi nhà mơ ước!',
    offlineExtension: 'Kể cho ba mẹ nghe căn phòng bé thích nhất trong ngôi nhà của mình.',
    payload: { kind: 'art_studio', artMode: 'color_fill', coloringTemplate: 'house', canvasTheme: 'Tô màu Ngôi nhà mơ ước' },
  },

  // Adventure 4: Khám phá đại dương
  {
    id: 'w12-adv4-s1', adventureGroupId: 'adv-4', adventureStageNumber: 1,
    title: 'Khám phá đại dương – Chặng 1: Đếm 6 chú cá rạn san hô',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '4. Khám phá đại dương', domain: 'toan_hoc',
    educationalGoal: 'Đếm chính xác 6 đối tượng trong câu chuyện thám hiểm biển xanh.',
    difficulty: 'kham_pha', interactionType: 'touch_count',
    voiceInstruction: 'Tàu ngầm tí hon đã lặn xuống rạn san hô! Bé chạm đếm đủ 6 chú cá xinh đang bơi nhé!',
    hintText: 'Bé chạm từng chú cá cam và đếm to từ 1 đến 6!',
    encouragementText: 'Đàn cá 6 chú vẫy đuôi chào bé thật vui!',
    offlineExtension: 'Cùng bé vẽ đàn cá nhiều màu bơi giữa rong biển xanh.',
    payload: { kind: 'touch_count', mode: 'count_items', itemEmoji: '🐠', itemName: 'chú cá', sceneLabel: 'Rạn san hô lung linh', targetCount: 6, totalDisplayed: 8, actionVerb: 'đếm cá' },
  },
  {
    id: 'w12-adv4-s2', adventureGroupId: 'adv-4', adventureStageNumber: 2,
    title: 'Khám phá đại dương – Chặng 2: Lật thẻ tìm bạn biển xanh',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '4. Khám phá đại dương', domain: 'tu_duy',
    educationalGoal: 'Rèn trí nhớ hình ảnh gắn với sinh vật biển.',
    difficulty: 'kham_pha', interactionType: 'memory_game',
    voiceInstruction: 'Các bạn sinh vật biển đang chơi trốn tìm sau vỏ sò! Bé lật thẻ tìm các cặp bạn giống nhau nhé!',
    hintText: 'Bé mở từ từ và nhớ vị trí của bạn Cá heo, Rùa biển và Bạch tuộc nhé!',
    encouragementText: 'Tuyệt vời! Bé đã tìm thấy tất cả các bạn đại dương rồi!',
    offlineExtension: 'Hỏi bé kể tên 3 loài động vật sống dưới đại dương mà bé nhớ.',
    payload: { kind: 'memory_game', variant: 'flip_pairs', items: [{ id: '1', label: 'Cá heo', emoji: '🐬' }, { id: '2', label: 'Rùa biển', emoji: '🐢' }, { id: '3', label: 'Bạch tuộc', emoji: '🐙' }] },
  },
  {
    id: 'w12-adv4-s3', adventureGroupId: 'adv-4', adventureStageNumber: 3,
    title: 'Khám phá đại dương – Chặng 3: Giữ biển sạch cùng Rùa con',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '4. Khám phá đại dương', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Giáo dục tình yêu đại dương và hành động bảo vệ môi trường biển.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Để bạn Rùa Biển và San hô luôn khỏe mạnh, chúng mình nên làm gì mỗi khi đi chơi biển?',
    hintText: 'Không xả rác nhựa xuống biển sẽ giúp các bạn cá bơi lội an toàn đấy!',
    encouragementText: 'Hoan hô nhà thám hiểm đại dương xanh! Chuyến đi thật kỳ diệu!',
    offlineExtension: 'Cùng ba mẹ gấp chiếc thuyền giấy thả thử trong chậu nước ở nhà.',
    payload: {
      kind: 'tap_select',
      promptText: 'Hành động nào giúp đại dương luôn xanh sạch?',
      promptEmoji: '🌊🐢',
      options: [
        { id: 'a', label: 'Mang rác về bỏ đúng thùng quy định', emoji: '♻️💙', isCorrect: true },
        { id: 'b', label: 'Thả túi nilon trôi theo sóng', emoji: '🚫', isCorrect: false },
      ],
    },
  },

  // Adventure 5: Robot tìm kho báu
  {
    id: 'w12-adv5-s1', adventureGroupId: 'adv-5', adventureStageNumber: 1,
    title: 'Robot tìm kho báu – Chặng 1: Giải mật mã quy luật cầu vồng',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '5. Robot tìm kho báu', domain: 'tu_duy',
    educationalGoal: 'Tìm quy luật để mở cánh cổng khu vườn kho báu.',
    difficulty: 'kham_pha', interactionType: 'tap_select',
    voiceInstruction: 'Cánh cổng kho báu cần một mật mã quy luật: Ngôi sao – Kim cương – Ngôi sao – Kim cương... Hình tiếp theo là gì?',
    hintText: 'Cứ sau Kim cương lại đến Ngôi sao vàng đấy bé!',
    encouragementText: 'Cánh cổng đã mở rộng rồi! Cùng dẫn Robot tiến vào thôi!',
    offlineExtension: 'Tạo mật mã quy luật bằng các viên kẹo hoặc khối Lego cùng ba mẹ.',
    payload: {
      kind: 'tap_select',
      subType: 'pattern',
      promptText: 'Chọn hình mở cánh cổng kho báu!',
      patternSequence: [{ emoji: '⭐' }, { emoji: '💎' }, { emoji: '⭐' }, { emoji: '💎' }],
      options: [
        { id: 'a', label: 'Ngôi sao', emoji: '⭐', isCorrect: true },
        { id: 'b', label: 'Kim cương', emoji: '💎', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv5-s2', adventureGroupId: 'adv-5', adventureStageNumber: 2,
    title: 'Robot tìm kho báu – Chặng 2: Lập trình Robot vượt đá lấy chìa khóa',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '5. Robot tìm kho báu', domain: 'ky_nang_lop_mot',
    educationalGoal: 'Xây dựng chuỗi lệnh điều khiển Robot thu thập chìa khóa và mở rương.',
    difficulty: 'kham_pha', interactionType: 'robot_grid',
    voiceInstruction: 'Bé hãy xếp thẻ mũi tên đưa Robot nhặt chiếc Chìa khóa rồi tới Rương kho báu nhé!',
    hintText: 'Đi thẳng sang phải 2 bước lấy chìa khóa rồi đi xuống 2 bước tới rương báu!',
    encouragementText: 'Chìa khóa đã mở chiếc rương kỳ diệu rồi!',
    offlineExtension: 'Giấu một cuốn sách tranh nhỏ trong phòng và vẽ bản đồ mũi tên cho bé đi tìm.',
    payload: { kind: 'robot_grid', rows: 4, cols: 4, start: { r: 0, c: 0 }, goal: { r: 2, c: 2 }, goalEmoji: '👑', obstacles: [{ r: 1, c: 0, emoji: '🪨' }], collectibles: [{ r: 0, c: 2, emoji: '🔑' }], hintSolution: ['right', 'right', 'down', 'down'] },
  },
  {
    id: 'w12-adv5-s3', adventureGroupId: 'adv-5', adventureStageNumber: 3,
    title: 'Robot tìm kho báu – Chặng 3: Chia sẻ kho báu tri thức',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '5. Robot tìm kho báu', domain: 'ngon_ngu',
    educationalGoal: 'Nhận ra giá trị của sách truyện và niềm vui học hỏi.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Bên trong rương kho báu là thật nhiều cuốn sách tranh kỳ diệu! Bé muốn làm gì với kho báu sách này?',
    hintText: 'Đọc cùng các bạn và chia sẻ những câu chuyện hay sẽ làm ai cũng vui!',
    encouragementText: 'Chúc mừng bé hoàn thành chuyến phiêu lưu Robot tìm kho báu!',
    offlineExtension: 'Cùng ba mẹ mở một cuốn sách tranh trên kệ và đọc chung 10 phút hôm nay.',
    payload: {
      kind: 'tap_select',
      promptText: 'Bé sẽ làm gì với rương sách kho báu thật hay?',
      promptEmoji: '📦📚✨',
      options: [
        { id: 'a', label: 'Cùng cô và các bạn đọc truyện thật vui', emoji: '📖🤗', isCorrect: true },
        { id: 'b', label: 'Khóa kín lại không ai xem', emoji: '🔒', isCorrect: false },
      ],
    },
  },

  // Adventure 6: Bé làm nông dân
  {
    id: 'w12-adv6-s1', adventureGroupId: 'adv-6', adventureStageNumber: 1,
    title: 'Bé làm nông dân – Chặng 1: Xếp trình tự trồng cây rau xanh',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '6. Bé làm nông dân', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Hiểu các bước chăm sóc cây trồng từ hạt giống đến thu hoạch.',
    difficulty: 'lam_quen', interactionType: 'sequence_order',
    voiceInstruction: 'Bác nông dân nhí ơi! Bé xếp đúng thứ tự 3 bước trồng cây rau từ lúc gieo hạt nhé!',
    hintText: 'Gieo hạt trước → Tưới nước đón nắng → Cây lớn tươi ngon!',
    encouragementText: 'Bác nông dân nhí giỏi quá! Luống rau xanh mướt rồi!',
    offlineExtension: 'Cho bé thử tưới nước cho một chậu cây bằng bình tưới nhỏ.',
    payload: {
      kind: 'sequence_order',
      steps: [
        { id: '1', label: 'Gieo hạt giống xuống đất', emoji: '🫘', orderIndex: 0 },
        { id: '2', label: 'Tưới nước và đón nắng mai', emoji: '💧☀️', orderIndex: 1 },
        { id: '3', label: 'Thu hoạch rau quả tươi ngon', emoji: '🥕🥬', orderIndex: 2 },
      ],
    },
  },
  {
    id: 'w12-adv6-s2', adventureGroupId: 'adv-6', adventureStageNumber: 2,
    title: 'Bé làm nông dân – Chặng 2: Thu hoạch 5 củ cà rốt giòn ngọt',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '6. Bé làm nông dân', domain: 'toan_hoc',
    educationalGoal: 'Đếm số lượng 5 gắn với lao động thu hoạch vui vẻ.',
    difficulty: 'lam_quen', interactionType: 'touch_count',
    voiceInstruction: 'Cà rốt đã chín đỏ trên luống rồi! Bé chạm nhổ đúng 5 củ cà rốt bỏ vào sọt nhé!',
    hintText: 'Bé chạm lần lượt 5 củ cà rốt và đếm vang cùng Sơn Ca!',
    encouragementText: 'Một sọt cà rốt đầy ắp thật thích mắt!',
    offlineExtension: 'Cùng ba mẹ rửa rau sạch hoặc nhặt rau đơn giản chuẩn bị bữa cơm.',
    payload: { kind: 'touch_count', mode: 'count_items', itemEmoji: '🥕', itemName: 'củ cà rốt', sceneLabel: 'Nông trại nắng vàng', targetCount: 5, totalDisplayed: 7, actionVerb: 'thu hoạch cà rốt' },
  },
  {
    id: 'w12-adv6-s3', adventureGroupId: 'adv-6', adventureStageNumber: 3,
    title: 'Bé làm nông dân – Chặng 3: Nối sản vật với bạn nông trại',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '6. Bé làm nông dân', domain: 'tu_duy',
    educationalGoal: 'Nhận biết mối liên hệ giữa vật nuôi và sản phẩm quen thuộc.',
    difficulty: 'kham_pha', interactionType: 'match_pairs',
    voiceInstruction: 'Bé nối từng bạn ở nông trại với món quà bổ dưỡng bạn ấy mang lại cho chúng mình nhé!',
    hintText: 'Cô Bò cho sữa tươi, Cô Gà cho quả trứng, Bạn Ong cho mật ngọt!',
    encouragementText: 'Chúc mừng bé hoàn thành hành trình Bé làm nông dân thật vui!',
    offlineExtension: 'Nhìn vào bữa ăn hôm nay và cùng bé đoán xem món nào từ thực vật, món nào từ vật nuôi.',
    payload: {
      kind: 'match_pairs',
      pairs: [
        { id: '1', leftLabel: 'Cô Bò sữa', leftEmoji: '🐄', rightLabel: 'Sữa tươi', rightEmoji: '🥛' },
        { id: '2', leftLabel: 'Cô Gà mái', leftEmoji: '🐔', rightLabel: 'Quả trứng', rightEmoji: '🥚' },
        { id: '3', leftLabel: 'Chú Ong vàng', leftEmoji: '🐝', rightLabel: 'Mật ong', rightEmoji: '🍯' },
      ],
    },
  },

  // Adventure 7: Chuyến tàu đến trường tiểu học
  {
    id: 'w12-adv7-s1', adventureGroupId: 'adv-7', adventureStageNumber: 1,
    title: 'Chuyến tàu lớp Một – Chặng 1: Chuẩn bị chiếc cặp sách xinh',
    worldId: 12, ageGroups: ['5-6'], topic: '7. Chuyến tàu đến trường tiểu học', domain: 'ky_nang_lop_mot',
    educationalGoal: 'Phân biệt đồ dùng cần mang khi đi học tiểu học.',
    difficulty: 'lam_quen', interactionType: 'sort_classify',
    voiceInstruction: 'Tu tu xình xịch! Trước khi lên chuyến tàu lớp Một, bé xếp đồ dùng học tập vào cặp sách nhé!',
    hintText: 'Sách, vở, bút chì vào cặp sách; gối ngủ và xe tải đồ chơi để ở nhà nhé!',
    encouragementText: 'Chiếc cặp sách đã sẵn sàng! Lên toa tàu số 2 thôi nào!',
    offlineExtension: 'Cùng bé tập đeo ba lô gọn gàng trên hai vai và kéo khóa cẩn thận.',
    payload: {
      kind: 'sort_classify',
      buckets: [
        { id: 'bag', label: 'Vào Cặp sách', emoji: '🎒', colorClass: 'bg-[#FCE7F3] border-[#F9A8D4]' },
        { id: 'stay', label: 'Ở lại phòng bé', emoji: '🧸', colorClass: 'bg-[#FEF3C7] border-[#FCD34D]' },
      ],
      items: [
        { id: '1', label: 'Quyển vở', emoji: '📓', bucketId: 'bag' },
        { id: '2', label: 'Bút chì', emoji: '✏️', bucketId: 'bag' },
        { id: '3', label: 'Gấu bông to', emoji: '🧸', bucketId: 'stay' },
        { id: '4', label: 'Chiếc gối', emoji: '🛏️', bucketId: 'stay' },
      ],
    },
  },
  {
    id: 'w12-adv7-s2', adventureGroupId: 'adv-7', adventureStageNumber: 2,
    title: 'Chuyến tàu lớp Một – Chặng 2: Tìm chữ cái mở ga tàu',
    worldId: 12, ageGroups: ['5-6'], topic: '7. Chuyến tàu đến trường tiểu học', domain: 'ngon_ngu',
    educationalGoal: 'Nhận diện chữ cái quen thuộc một cách nhẹ nhàng, vui tươi.',
    difficulty: 'kham_pha', interactionType: 'match_pairs',
    voiceInstruction: 'Ga tàu có 3 tấm vé chữ cái: "a", "o", "m". Bé nối mỗi chữ cái với hình ảnh phù hợp nhé!',
    hintText: 'a – quả cam/cá, o – con ong, m – con mèo!',
    encouragementText: 'Tấm vé hợp lệ rồi! Đoàn tàu lăn bánh tới sân trường!',
    offlineExtension: 'Chơi tìm chữ cái in trên biển tên đường hoặc bìa sách khi đi dạo cùng ba mẹ.',
    payload: {
      kind: 'match_pairs',
      pairs: [
        { id: '1', leftLabel: 'Chữ a', leftEmoji: 'a', rightLabel: 'Con cá', rightEmoji: '🐟' },
        { id: '2', leftLabel: 'Chữ o', leftEmoji: 'o', rightLabel: 'Con ong', rightEmoji: '🐝' },
        { id: '3', leftLabel: 'Chữ m', leftEmoji: 'm', rightLabel: 'Con mèo', rightEmoji: '🐱' },
      ],
    },
  },
  {
    id: 'w12-adv7-s3', adventureGroupId: 'adv-7', adventureStageNumber: 3,
    title: 'Chuyến tàu lớp Một – Chặng 3: Tự tin chào thầy cô và bạn mới',
    worldId: 12, ageGroups: ['5-6'], topic: '7. Chuyến tàu đến trường tiểu học', domain: 'ky_nang_lop_mot',
    educationalGoal: 'Tạo tâm thế vui vẻ, tự tin kết bạn khi vào trường mới.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Chuyến tàu đã cập bến Trường Tiểu học! Bé chọn lời chào thật tươi gửi tới cô giáo và các bạn mới nhé!',
    hintText: 'Nụ cười tươi và lời chào lễ phép sẽ giúp bé có thật nhiều bạn mới ngay ngày đầu!',
    encouragementText: 'Chúc mừng bé hoàn thành Chuyến tàu đến trường tiểu học thật tự tin!',
    offlineExtension: 'Đóng vai cô giáo lớp Một và học sinh mới cùng ba mẹ trong 3 phút thật vui.',
    payload: {
      kind: 'tap_select',
      promptText: 'Bé chào cô giáo và bạn mới thế nào cho thật tự tin?',
      promptEmoji: '🏫😊🎒',
      options: [
        { id: 'a', label: '"Con chào cô ạ! Chào các bạn, mình rất vui được học chung!"', emoji: '🌟🤝', isCorrect: true },
        { id: 'b', label: 'Trốn sau lưng ba mẹ không dám nhìn ai', emoji: '🙈', isCorrect: false },
      ],
    },
  },

  // Adventure 8: Nhà phát minh tí hon
  {
    id: 'w12-adv8-s1', adventureGroupId: 'adv-8', adventureStageNumber: 1,
    title: 'Nhà phát minh tí hon – Chặng 1: Thử vật liệu đóng thuyền nổi',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '8. Nhà phát minh tí hon', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Vận dụng tính chất vật nổi – vật chìm để chọn vật liệu chế tạo.',
    difficulty: 'kham_pha', interactionType: 'tap_select',
    voiceInstruction: 'Nhà phát minh nhí muốn làm một chiếc thuyền nổi trên mặt nước để chở Sơn Ca. Bé chọn vật liệu nào nhỉ?',
    hintText: 'Gỗ nhẹ nổi trên nước, còn viên đá nặng sẽ chìm xuống đấy!',
    encouragementText: 'Ý tưởng xuất sắc! Chiếc thuyền gỗ nổi thật vững vàng!',
    offlineExtension: 'Cùng ba mẹ thử thả một mảnh xốp/gỗ nhỏ và một viên bi trong chậu nước.',
    payload: {
      kind: 'tap_select',
      promptText: 'Chọn vật liệu NỔI trên nước để làm chiếc thuyền mini!',
      promptEmoji: '🌊⛵',
      options: [
        { id: 'a', label: 'Thanh gỗ nhẹ', emoji: '🪵', isCorrect: true },
        { id: 'b', label: 'Viên đá sỏi nặng', emoji: '🪨', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv8-s2', adventureGroupId: 'adv-8', adventureStageNumber: 2,
    title: 'Nhà phát minh tí hon – Chặng 2: Dùng Nam châm tìm chìa khóa rơi',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '8. Nhà phát minh tí hon', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Ứng dụng sức hút của nam châm giải quyết tình huống thực tế.',
    difficulty: 'kham_pha', interactionType: 'tap_select',
    voiceInstruction: 'Chiếc kẹp giấy sắt rơi xuống khe nhỏ hẹp tay không với tới. Nhà phát minh nhí dùng gì để lấy lên thật dễ?',
    hintText: 'Vật gì có sức hút kỳ diệu hút dính các đồ bằng sắt nhỉ?',
    encouragementText: 'Phát minh thông minh quá! Nam châm hút lên gọn ơ!',
    offlineExtension: 'Buộc sợi dây nhỏ vào cục nam châm tủ lạnh chơi trò "câu kẹp giấy" an toàn cùng ba mẹ.',
    payload: {
      kind: 'tap_select',
      promptText: 'Dụng cụ nào giúp lấy chiếc kẹp giấy sắt lên dễ dàng?',
      promptEmoji: '📎❓',
      options: [
        { id: 'a', label: 'Chiếc Nam châm buộc dây', emoji: '🧲', isCorrect: true },
        { id: 'b', label: 'Chiếc khăn giấy mềm', emoji: '🧻', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv8-s3', adventureGroupId: 'adv-8', adventureStageNumber: 3,
    title: 'Nhà phát minh tí hon – Chặng 3: Vẽ bản thiết kế phát minh của bé',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '8. Nhà phát minh tí hon', domain: 'nghe_thuat',
    educationalGoal: 'Thể hiện ý tưởng sáng tạo bằng hình vẽ tự do.',
    difficulty: 'thu_suc', interactionType: 'art_studio',
    voiceInstruction: 'Bây giờ nhà phát minh nhí hãy vẽ chiếc máy hoặc món đồ chơi kỳ diệu mà bé mơ ước sáng chế ra nhé!',
    hintText: 'Bé có thể vẽ robot tưới cây, xe bay cầu vồng hay bất kỳ phát minh nào bé thích!',
    encouragementText: 'Chúc mừng Nhà phát minh tí hon với ý tưởng thật tuyệt vời!',
    offlineExtension: 'Kể cho cả nhà nghe phát minh bé vừa vẽ có công dụng đặc biệt gì nhé!',
    payload: { kind: 'art_studio', artMode: 'free_draw', canvasTheme: 'Bản vẽ phát minh của bé' },
  },

  // Adventure 9: Bé khám phá quê hương
  {
    id: 'w12-adv9-s1', adventureGroupId: 'adv-9', adventureStageNumber: 1,
    title: 'Khám phá quê hương – Chặng 1: Ghé thăm đầm sen và lũy tre làng',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '9. Bé khám phá quê hương', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Yêu quý vẻ đẹp làng quê và bản sắc văn hóa Việt Nam.',
    difficulty: 'lam_quen', interactionType: 'hotspot_explore',
    voiceInstruction: 'Chào bé về thăm làng quê Việt Nam yên bình! Bé chạm vào từng hình ảnh thân thương trên tranh nhé!',
    hintText: 'Bé chạm vào bông hoa sen, cây tre xanh và chiếc nón lá để nghe giới thiệu nha!',
    encouragementText: 'Quê hương Việt Nam mình thật đẹp và dịu dàng phải không bé!',
    offlineExtension: 'Cùng ba mẹ xem ảnh gia đình về thăm quê hoặc ảnh danh lam thắng cảnh Việt Nam.',
    payload: {
      kind: 'hotspot_explore',
      sceneTitle: 'Làng quê Việt Nam thanh bình',
      sceneBackdrop: 'linear-gradient(135deg, #DCFCE7 0%, #FEF9C3 55%, #FFE4E6 100%)',
      hotspots: [
        { id: 'q1', xPercent: 25, yPercent: 56, emoji: '🪷', title: 'Đầm sen hồng', fact: 'Hoa sen thơm ngát nở rộ giữa những chiếc lá xanh tròn xoe trên mặt hồ.' },
        { id: 'q2', xPercent: 52, yPercent: 40, emoji: '🎋', title: 'Lũy tre xanh mát', fact: 'Tre xanh rì rào trong gió tạo bóng mát cho con đường làng.' },
        { id: 'q3', xPercent: 78, yPercent: 52, emoji: '👒', title: 'Chiếc nón lá', fact: 'Chiếc nón lá che nắng che mưa, làm chiếc quạt mát tay ngày hè.' },
      ],
      checkQuestion: 'Hương hoa nào tỏa ngát trên mặt đầm làng quê Việt Nam?',
      checkOptions: [
        { id: 'a', label: 'Hoa Sen hồng', emoji: '🪷', isCorrect: true },
        { id: 'b', label: 'Bông tuyết trắng', emoji: '❄️', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv9-s2', adventureGroupId: 'adv-9', adventureStageNumber: 2,
    title: 'Khám phá quê hương – Chặng 2: Đếm 5 chiếc đèn lồng Hội An',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '9. Bé khám phá quê hương', domain: 'toan_hoc',
    educationalGoal: 'Tích hợp đếm số lượng gắn với hình ảnh phố cổ đèn lồng rực rỡ.',
    difficulty: 'lam_quen', interactionType: 'touch_count',
    voiceInstruction: 'Phố cổ buổi tối lung linh quá! Bé hãy chạm thắp sáng đủ 5 chiếc đèn lồng đỏ nhé!',
    hintText: 'Bé chạm từng chiếc đèn lồng và đếm 1, 2, 3, 4, 5 nha!',
    encouragementText: '5 chiếc đèn lồng tỏa sáng ấm áp cả con phố nhỏ!',
    offlineExtension: 'Cùng bé gấp chiếc đèn lồng nhỏ bằng giấy màu trang trí góc học tập.',
    payload: { kind: 'touch_count', mode: 'count_items', itemEmoji: '🏮', itemName: 'chiếc đèn lồng', sceneLabel: 'Phố cổ đèn lồng', targetCount: 5, totalDisplayed: 7, actionVerb: 'thắp đèn lồng' },
  },
  {
    id: 'w12-adv9-s3', adventureGroupId: 'adv-9', adventureStageNumber: 3,
    title: 'Khám phá quê hương – Chặng 3: Vẽ bức tranh Quê hương tươi đẹp',
    worldId: 12, ageGroups: ['4-5', '5-6'], topic: '9. Bé khám phá quê hương', domain: 'nghe_thuat',
    educationalGoal: 'Thể hiện tình yêu quê hương qua sắc màu tạo hình.',
    difficulty: 'kham_pha', interactionType: 'art_studio',
    voiceInstruction: 'Bé hãy vẽ ông mặt trời, cánh đồng, đầm sen hay mái nhà thân thương của quê hương bé nhé!',
    hintText: 'Bé vẽ thoải mái theo cảm nhận của mình rồi lưu vào Triển lãm của bé nha!',
    encouragementText: 'Chúc mừng bé hoàn thành chuyến phiêu lưu Khám phá quê hương thật ý nghĩa!',
    offlineExtension: 'Hát cùng cả nhà bài hát "Quê hương tươi đẹp".',
    payload: { kind: 'art_studio', artMode: 'free_draw', canvasTheme: 'Quê hương tươi đẹp của bé' },
  },

  // Adventure 10: Lễ hội sắc màu
  {
    id: 'w12-adv10-s1', adventureGroupId: 'adv-10', adventureStageNumber: 1,
    title: 'Lễ hội sắc màu – Chặng 1: Pha màu trang trí lễ hội',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '10. Lễ hội sắc màu', domain: 'kham_pha_khoa_hoc',
    educationalGoal: 'Khám phá sự biến hóa của màu sắc trong không khí lễ hội.',
    difficulty: 'lam_quen', interactionType: 'tap_select',
    voiceInstruction: 'Chào mừng bé đến Lễ hội sắc màu! Để có màu TÍM mộng mơ trang trí sân khấu, bé pha màu Đỏ với màu gì nhỉ?',
    hintText: 'Đỏ trộn Xanh dương sẽ hóa ra màu Tím lavender tuyệt đẹp đấy!',
    encouragementText: 'Phép màu sắc đẹp quá! Sân khấu lễ hội đã rực rỡ sắc tím rồi!',
    offlineExtension: 'Cùng bé dùng màu nước in dấu bàn tay nhiều sắc màu lên giấy trắng.',
    payload: {
      kind: 'tap_select',
      promptText: 'Đỏ + Màu gì = Màu Tím rực rỡ?',
      promptEmoji: '🔴 + ❓ = 🟣',
      options: [
        { id: 'a', label: 'Màu Xanh dương', emoji: '🔵', isCorrect: true },
        { id: 'b', label: 'Màu Vàng', emoji: '🟡', isCorrect: false },
      ],
    },
  },
  {
    id: 'w12-adv10-s2', adventureGroupId: 'adv-10', adventureStageNumber: 2,
    title: 'Lễ hội sắc màu – Chặng 2: Tô màu Chú Bướm tham dự lễ hội',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '10. Lễ hội sắc màu', domain: 'nghe_thuat',
    educationalGoal: 'Tự do phối màu đôi cánh bướm rực rỡ.',
    difficulty: 'lam_quen', interactionType: 'art_studio',
    voiceInstruction: 'Chú Bướm muốn diện bộ cánh rực rỡ nhất dự Lễ hội sắc màu! Bé tô màu cho bạn Bướm nhé!',
    hintText: 'Bé phối nhiều sắc màu tươi vui cho từng cánh bướm nhé!',
    encouragementText: 'Chú Bướm sải cánh rực rỡ bay vào lễ hội rồi!',
    offlineExtension: 'Gấp đôi tờ giấy, nhỏ vài giọt màu một bên rồi gập lại mở ra thành chú bướm đối xứng!',
    payload: { kind: 'art_studio', artMode: 'color_fill', coloringTemplate: 'butterfly', canvasTheme: 'Chú Bướm dự Lễ hội sắc màu' },
  },
  {
    id: 'w12-adv10-s3', adventureGroupId: 'adv-10', adventureStageNumber: 3,
    title: 'Lễ hội sắc màu – Chặng 3: Chơi Đàn cầu vồng mừng Lễ hội',
    worldId: 12, ageGroups: ['3-4', '4-5', '5-6'], topic: '10. Lễ hội sắc màu', domain: 'nghe_thuat',
    educationalGoal: 'Khép lại chuyến phiêu lưu bằng niềm vui âm nhạc và vận động.',
    difficulty: 'lam_quen', interactionType: 'art_studio',
    voiceInstruction: 'Lễ hội sắc màu khai mạc rồi! Bé hãy gõ lên chiếc đàn cầu vồng sáng tác một giai điệu vui chúc mừng nhé!',
    hintText: 'Bé chạm vào các phím cầu vồng và vẫy tay nhún nhảy theo tiếng nhạc nha!',
    encouragementText: 'Hoan hô! Bé đã tỏa sáng rực rỡ tại Lễ hội sắc màu!',
    offlineExtension: 'Cả nhà cùng bật một bài nhạc thiếu nhi vui tươi và nhảy múa tự do 3 phút!',
    payload: { kind: 'art_studio', artMode: 'music_play', musicPrompt: 'Chơi bản nhạc chúc mừng Lễ hội sắc màu!' },
  },
];

export const FUTURE_ACTIVITIES: ActivityItem[] = [
  ...robotActivities,
  ...gradeOneActivities,
  ...adventureActivities,
];
