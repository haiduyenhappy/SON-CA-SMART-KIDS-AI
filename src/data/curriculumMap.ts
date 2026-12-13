import type { AgeGroup, DevDomain, DifficultyLevel, WorldId } from '../types/app';

export interface CurriculumKnowledgeGroup {
  id: string;
  ageGroup: AgeGroup;
  domain: DevDomain;
  worldId: WorldId;
  title: string;
  educationalGoal: string;
  coreContent: string;
  difficulty: DifficultyLevel;
  interactionModes: string;
  sampleVoiceInstruction: string;
  illustrationCue: string;
  illustrationEmoji: string;
  gentleHint: string;
  offlineExtension: string;
  linkedActivityIds: string[];
}

export interface AgeStageOverview {
  ageGroup: AgeGroup;
  title: string;
  subtitle: string;
  pedagogicalPrinciples: string[];
  boundariesNote: string;
}

export const AGE_STAGE_OVERVIEWS: Record<AgeGroup, AgeStageOverview> = {
  '3-4': {
    ageGroup: '3-4',
    title: 'Bản đồ kiến thức & kỹ năng – Bé 3–4 tuổi (Mẫu giáo bé)',
    subtitle: 'Khơi gợi cảm giác an toàn, tò mò giác quan, đếm đến 5, vốn từ gần gũi và thao tác chạm đơn giản.',
    pedagogicalPrinciples: [
      'Ưu tiên trực quan sinh động, mỗi màn hình ít lựa chọn (2–3 hình lớn rõ nét).',
      'Đếm và nhận biết số lượng trong phạm vi 5; phân biệt to–nhỏ, dài–ngắn, trên–dưới, 3–4 màu sắc và hình tròn/vuông/tam giác.',
      'Nghe hiểu lời nói dịu dàng, phát âm tròn rõ tên đồ vật/con vật và nói câu ngắn đủ ý.',
      'Hoạt động ngắn gọn (3–5 phút), động viên tức thì, khuyến khích trải nghiệm bằng tay và vận động thật.',
    ],
    boundariesNote:
      'Không yêu cầu trẻ 3–4 tuổi nhận mặt đủ 29 chữ cái, không đếm quá phạm vi 5, không tạo bài tập nhiều bước gây mệt mỏi.',
  },
  '4-5': {
    ageGroup: '4-5',
    title: 'Bản đồ kiến thức & kỹ năng – Bé 4–5 tuổi (Mẫu giáo nhỡ)',
    subtitle: 'Mở rộng nhận thức số lượng đến 7–8, làm quen chữ cái qua hình ảnh, quy luật AB/AAB, thí nghiệm STEM và ghép bước Robot.',
    pedagogicalPrinciples: [
      'Đếm, so sánh nhiều hơn – ít hơn – bằng nhau và tách gộp trực quan trong phạm vi 5–7.',
      'Làm quen âm – hình ảnh chữ cái tiếng Việt tự nhiên qua từ gần gũi, đồng dao và kể lại đoạn truyện ngắn.',
      'Phân loại theo 1–2 dấu hiệu, hoàn thành quy luật lặp lại và tham gia quy trình STEM Quan sát – Dự đoán – Thử nghiệm.',
      'Bước đầu lập kế hoạch 3–5 bước đơn giản cùng Robot Thông thái để rèn tư duy trình tự.',
    ],
    boundariesNote:
      'Không ép viết chữ hay ghép vần theo chương trình tiểu học; mọi trải nghiệm chữ cái và số lượng đều gắn liền với trò chơi vui.',
  },
  '5-6': {
    ageGroup: '5-6',
    title: 'Bản đồ kiến thức & kỹ năng – Bé 5–6 tuổi (Mẫu giáo lớn)',
    subtitle: 'Hoàn thiện biểu tượng toán học trong phạm vi 10, ngôn ngữ mạch lạc, tư duy logic, lập trình gỡ lỗi nhẹ và tâm thế tự tin vào lớp Một.',
    pedagogicalPrinciples: [
      'Đếm, tách – gộp trực quan trong phạm vi 10, đo lường bằng 1 đơn vị quy ước và định hướng không gian linh hoạt.',
      'Nhận biết tự nhiên 29 chữ cái tiếng Việt qua hình ảnh, kể chuyện theo trình tự tranh, tô nét cơ bản nhẹ nhàng.',
      'Suy luận nguyên nhân – kết quả, phân tích bảng logic 2 thuộc tính, thí nghiệm STEM 5 bước và sửa bước đi cho Robot.',
      'Nuôi dưỡng tâm thế vui vẻ, tự phục vụ, lắng nghe, hợp tác cùng bạn bè để sẵn sàng bước vào lớp Một.',
    ],
    boundariesNote:
      'Tuyệt đối không dạy trước chương trình lớp Một (không tính nhẩm phép cộng trừ trên 10, không đọc viết chính tả, không kiểm tra điểm số).',
  },
};

export const CURRICULUM_KNOWLEDGE_MAP: CurriculumKnowledgeGroup[] = [
  // =========================================================================
  // ĐỘ TUỔI 3–4 TUỔI (MẪU GIÁO BÉ)
  // =========================================================================
  {
    id: 'map-34-math',
    ageGroup: '3-4',
    domain: 'toan_hoc',
    worldId: 1,
    title: 'Biểu tượng số lượng đến 5, hình dạng và so sánh to–nhỏ, dài–ngắn',
    educationalGoal: 'Hình thành biểu tượng số lượng ban đầu trong phạm vi 5, nhận biết hình tròn/vuông/tam giác và định hướng trên–dưới.',
    coreContent: 'Đếm từng đối tượng từ 1 đến 5; nhận biết màu cơ bản; phân biệt to–nhỏ, dài–ngắn, trên–dưới quanh vật làm chuẩn.',
    difficulty: 'lam_quen',
    interactionModes: 'Chạm đếm từng quả/hoa, chạm chọn hình lớn trực quan (2–3 lựa chọn).',
    sampleVoiceInstruction: 'Bé hãy chạm nhẹ tưới nước và đếm thật to từng bông hoa cúc vàng cùng Sơn Ca nhé!',
    illustrationCue: 'Vườn táo, hoa cúc nở, đoàn tàu đồ chơi dài – ngắn và cây táo có chú chim bay phía trên.',
    illustrationEmoji: '🏰🌼',
    gentleHint: 'Bé chỉ tay đếm chậm từng bông một cùng Sơn Ca nhé: một, hai, ba, bốn!',
    offlineExtension: 'Xếp 3–5 chiếc cốc hoặc quả trái cây thật thành hàng ngang để bé chỉ tay đếm và so sánh vật to – vật nhỏ.',
    linkedActivityIds: ['w1-deep-count-flowers-34', 'w1-deep-spatial-34', 'w1-deep-length-34'],
  },
  {
    id: 'map-34-lang',
    ageGroup: '3-4',
    domain: 'ngon_ngu',
    worldId: 2,
    title: 'Nghe hiểu âm thanh quen thuộc, mở rộng vốn từ và nói câu ngắn đủ ý',
    educationalGoal: 'Phát triển khả năng lắng nghe, gọi đúng tên đồ vật/con vật/hành động và giao tiếp lễ phép, tự tin.',
    coreContent: 'Nghe tiếng kêu đoán con vật, gọi tên hành động vệ sinh hằng ngày, nghe truyện ngắn 3 trang giàu hình ảnh.',
    difficulty: 'lam_quen',
    interactionModes: 'Nghe âm thanh chạm chọn hình, nối cặp đồ dùng – hành động, nghe truyện tương tác.',
    sampleVoiceInstruction: 'Ò ó o! Sáng rồi bé ơi! Đố bé bạn nhỏ nào đánh thức cả ngôi làng mỗi buổi sớm mai?',
    illustrationCue: 'Nông trại buổi sớm với gà trống, mèo con, vịt vàng và đồ dùng cá nhân đáng yêu.',
    illustrationEmoji: '🌳🐓',
    gentleHint: 'Bạn ấy có chiếc mào đỏ xinh và gáy vang "Ò ó o" mỗi sáng đấy bé!',
    offlineExtension: 'Chơi trò bắt chước tiếng kêu con vật và khuyến khích bé nói trọn câu khi nhờ giúp đỡ hoặc chào hỏi.',
    linkedActivityIds: ['w2-deep-sound-animal-34', 'w2-deep-actions-34', 'w6-story-tho-bong'],
  },
  {
    id: 'map-34-logic',
    ageGroup: '3-4',
    domain: 'tu_duy',
    worldId: 3,
    title: 'Quan sát điểm giống – khác và phân loại theo 1 dấu hiệu gần gũi',
    educationalGoal: 'Rèn khả năng chú ý có chủ định, phân biệt nhóm đồ vật theo công dụng và tìm đường mê cung đơn giản.',
    coreContent: 'Phân loại đồ ăn – đồ chơi, ghép bóng rõ nét, đi mê cung ngắn 4×4 ít ngã rẽ.',
    difficulty: 'lam_quen',
    interactionModes: 'Kéo thả hoặc chạm phân loại vào 2 giỏ, mê cung 4×4 trực quan.',
    sampleVoiceInstruction: 'Bé giúp Sơn Ca xếp món ăn ngon vào giỏ Bếp và xếp đồ chơi vào hộp Đồ chơi nhé!',
    illustrationCue: 'Hai giỏ phân loại màu pastel ấm áp cùng táo đỏ, bánh mì, gấu bông và bóng tròn.',
    illustrationEmoji: '🌈🧸',
    gentleHint: 'Món nào bé ăn được thì mình đặt vào giỏ Bếp, món nào để chơi mình đặt vào hộp Đồ chơi nhé!',
    offlineExtension: 'Mời bé cùng cô cất dọn góc đồ chơi: xếp sách vào giá sách, xếp khối gỗ vào rổ khối gỗ.',
    linkedActivityIds: ['w3-deep-sort-food-toy-34', 'w3-maze-1', 'w3-maze-2'],
  },
  {
    id: 'map-34-stem',
    ageGroup: '3-4',
    domain: 'kham_pha_khoa_hoc',
    worldId: 4,
    title: 'Khám phá 5 giác quan, thiên nhiên gần gũi và thói quen yêu nước sạch',
    educationalGoal: 'Khơi gợi sự tò mò về cơ thể mình, cảm nhận thiên nhiên bằng giác quan và giữ gìn nước sạch.',
    coreContent: 'Nhận biết mắt–tai–mũi–tay, thí nghiệm vật chìm – vật nổi đơn giản, biết khóa vòi nước sau khi rửa tay.',
    difficulty: 'lam_quen',
    interactionModes: 'Nối cặp giác quan, thí nghiệm STEM tương tác chạm thả vật, chạm chọn hành động đẹp.',
    sampleVoiceInstruction: 'Bé hãy nối mỗi bộ phận trên khuôn mặt với điều kỳ diệu mà bộ phận ấy giúp bé cảm nhận nhé!',
    illustrationCue: 'Khuôn mặt tươi cười bên cầu vồng, nốt nhạc, bông hoa thơm và giọt nước sạch lấp lánh.',
    illustrationEmoji: '🧪💧',
    gentleHint: 'Đôi mắt giúp bé nhìn cầu vồng, đôi tai nghe nhạc và chiếc mũi ngửi hoa thơm đấy!',
    offlineExtension: 'Chơi “Chiếc túi kỳ diệu”: bé nhắm mắt sờ đồ vật thật trong túi (bông, quả cam, thìa) và đoán tên.',
    linkedActivityIds: ['w4-deep-senses-34', 'w4-deep-clean-water-34', 'w4-stem-sink-float'],
  },
  {
    id: 'map-34-robot',
    ageGroup: '3-4',
    domain: 'ky_nang_lop_mot',
    worldId: 10,
    title: 'Làm quen hướng đi sang phải – xuống dưới cùng Robot nhí (2–3 bước)',
    educationalGoal: 'Bước đầu hình thành cảm nhận về trình tự từng bước một thông qua điều khiển Robot thân thiện.',
    coreContent: 'Lưới 3×3 không chướng ngại phức tạp, ghép 2–3 thẻ mũi tên lớn đưa Robot đến bông hoa hoặc quả táo.',
    difficulty: 'lam_quen',
    interactionModes: 'Chạm thẻ mũi tên trực quan và bấm chạy Robot từng ô.',
    sampleVoiceInstruction: 'Bông hoa ở ngay bên phải Robot đấy! Bé chọn 2 mũi tên sang phải rồi bấm Chạy Robot nhé!',
    illustrationCue: 'Chú Robot xanh ngọc mỉm cười trên sân lát đá 3×3 hướng về bông hoa hồng và quả táo đỏ.',
    illustrationEmoji: '🤖🌸',
    gentleHint: 'Bé nhìn hướng mũi tên chỉ sang phải rồi chạm 2 lần để Robot bước 2 bước nhé!',
    offlineExtension: 'Dán 3 ô vuông giấy trên sàn lớp để bé đóng vai Robot bước thật theo lời chỉ dẫn “Bước sang phải 2 bước”.',
    linkedActivityIds: ['w10-deep-robot-34-a', 'w10-deep-robot-34-b'],
  },

  // =========================================================================
  // ĐỘ TUỔI 4–5 TUỔI (MẪU GIÁO NHỠ)
  // =========================================================================
  {
    id: 'map-45-math',
    ageGroup: '4-5',
    domain: 'toan_hoc',
    worldId: 1,
    title: 'Đếm, so sánh nhiều hơn – ít hơn và thêm bớt trực quan trong phạm vi 7',
    educationalGoal: 'Củng cố kỹ năng đếm đến 7, so sánh hai nhóm đối tượng và bước đầu nhận biết tách – gộp bằng đồ vật.',
    coreContent: 'Đếm hái quả theo yêu cầu, so sánh giỏ nhiều hơn – ít hơn (phạm vi 6–7), nhận biết hình chữ nhật và khối cầu.',
    difficulty: 'kham_pha',
    interactionModes: 'Chạm đếm & thêm bớt trực quan, chạm chọn so sánh nhóm số lượng.',
    sampleVoiceInstruction: 'Bé hãy đếm số quả dâu tây trong hai giỏ và chọn giỏ có nhiều quả hơn nhé!',
    illustrationCue: 'Những giỏ dâu tây, cây táo chín đỏ và các khối hình học màu sắc hài hòa.',
    illustrationEmoji: '🏰🍓',
    gentleHint: 'Bé đếm từng quả dâu trong mỗi giỏ rồi xem giỏ nào nhiều hơn nhé!',
    offlineExtension: 'Xếp tương ứng 1–1 giữa cốc và thìa trên bàn ăn để bé tự nhận xét nhóm nào nhiều hơn, ít hơn hay bằng nhau.',
    linkedActivityIds: ['w1-deep-compare-more-45', 'w1-count-apple-4', 'w1-count-carrot-5'],
  },
  {
    id: 'map-45-lang',
    ageGroup: '4-5',
    domain: 'ngon_ngu',
    worldId: 2,
    title: 'Làm quen chữ cái qua hình ảnh, cảm nhận vần điệu đồng dao và vốn từ nghề nghiệp',
    educationalGoal: 'Khơi gợi hứng thú với tiếng Việt giàu âm điệu, mở rộng vốn từ xã hội và làm quen chữ cái nhẹ nhàng qua tranh.',
    coreContent: 'Nhận diện chữ cái gắn từ quen thuộc (a, ă, â, b, c...), đọc đồng dao Việt Nam, gọi tên nghề nghiệp và dụng cụ.',
    difficulty: 'kham_pha',
    interactionModes: 'Chạm chọn hình – chữ, nối cặp nghề nghiệp, nghe đọc đồng dao và truyện kể.',
    sampleVoiceInstruction: 'Bé lắng nghe câu đồng dao quen thuộc và chọn hình ảnh nối tiếp thật vui nhé!',
    illustrationCue: 'Cây chữ cái lung linh, chú cò trắng bên ao sen và các cô chú bác sĩ, đầu bếp, nông dân thân thiện.',
    illustrationEmoji: '🌳🦢',
    gentleHint: 'Bé đọc nhẩm lại câu đồng dao cùng Sơn Ca xem tiếng cuối nghe thật êm tai là gì nhé!',
    offlineExtension: 'Đọc đồng dao kết hợp vỗ tay theo nhịp và tổ chức góc đóng vai bác sĩ – đầu bếp trong lớp.',
    linkedActivityIds: ['w2-deep-rhyme-45', 'w2-deep-jobs-45', 'w2-letter-a'],
  },
  {
    id: 'map-45-logic',
    ageGroup: '4-5',
    domain: 'tu_duy',
    worldId: 3,
    title: 'Quy luật lặp lại A-B / A-A-B và phân loại theo 2–3 nhóm đặc điểm',
    educationalGoal: 'Phát triển khả năng phát hiện quy luật sắp xếp và phân loại sinh vật theo môi trường sống.',
    coreContent: 'Hoàn thành chuỗi lặp lại A-B-A-B và A-A-B, phân loại động vật dưới nước – trên cạn – bầu trời, mê cung 5×5.',
    difficulty: 'kham_pha',
    interactionModes: 'Hoàn thành chuỗi quy luật, kéo thả/chạm phân loại 3 nhóm, mê cung cầu vồng.',
    sampleVoiceInstruction: 'Bé quan sát chuỗi vòng hoa vàng – vàng – xanh rồi tìm hình nối tiếp thật khéo nhé!',
    illustrationCue: 'Vòng hoa mùa xuân lặp nhịp cùng ngôi nhà đại dương, đồng cỏ và bầu trời của các loài vật.',
    illustrationEmoji: '🌈🦋',
    gentleHint: 'Cứ hai bông hoa vàng lại đến một chiếc lá xanh đấy bé ơi!',
    offlineExtension: 'Cho bé xâu hạt vòng gỗ hoặc xếp lá – hoa – sỏi theo quy luật bé tự sáng tạo rồi đố bạn tìm hình tiếp theo.',
    linkedActivityIds: ['w3-deep-pattern-aab-45', 'w3-deep-sort-habitat-45', 'w3-maze-3'],
  },
  {
    id: 'map-45-stem',
    ageGroup: '4-5',
    domain: 'kham_pha_khoa_hoc',
    worldId: 4,
    title: 'Vòng đời sinh vật, tính chất vật liệu (cứng – mềm) và thí nghiệm STEM',
    educationalGoal: 'Nuôi dưỡng tư duy khoa học qua quan sát biến đổi tự nhiên và trải nghiệm đặc tính vật liệu quanh bé.',
    coreContent: 'Sắp xếp vòng đời bướm 4 giai đoạn, phân loại vật cứng – vật mềm, thí nghiệm nam châm – pha màu – hòa tan.',
    difficulty: 'kham_pha',
    interactionModes: 'Sắp xếp trình tự 4 bước, phân loại vật liệu, thí nghiệm STEM 5 bước trực quan.',
    sampleVoiceInstruction: 'Bé hãy xếp 4 chặng lớn lên kỳ diệu để bạn sâu xanh hóa thành chú bướm hoa rực rỡ nhé!',
    illustrationCue: 'Bốn khung tranh vòng đời Trứng – Sâu – Kén – Bướm và khay vật liệu đá cuội, gỗ, gối êm.',
    illustrationEmoji: '🧪🐛',
    gentleHint: 'Bắt đầu từ quả trứng nhỏ trên lá, nở ra bạn sâu xanh rồi ngủ trong chiếc kén ấm nhé!',
    offlineExtension: 'Chuẩn bị khay vật liệu thật (khối gỗ, bông gòn, khăn mềm, sỏi) để bé chạm tay cảm nhận và nặn vòng đời bướm.',
    linkedActivityIds: ['w4-deep-butterfly-life-45', 'w4-deep-hard-soft-45', 'w4-stem-color-mix'],
  },
  {
    id: 'map-45-robot',
    ageGroup: '4-5',
    domain: 'ky_nang_lop_mot',
    worldId: 10,
    title: 'Lập trình đường đi Robot 4×4 kết hợp thu thập mục tiêu trung gian',
    educationalGoal: 'Rèn kỹ năng lập kế hoạch 4–6 bước liên tiếp, tránh vật cản và hoàn thành nhiệm vụ theo thứ tự.',
    coreContent: 'Lưới 4×4 có cây/đá làm vật cản và giọt nước trung gian trước khi đưa Robot tới mầm cây.',
    difficulty: 'kham_pha',
    interactionModes: 'Ghép chuỗi thẻ mũi tên không cần viết mã và quan sát Robot thực thi từng bước.',
    sampleVoiceInstruction: 'Bé dẫn Robot đi qua giọt nước mát rồi mang đến tưới cho mầm cây xanh nhé!',
    illustrationCue: 'Sân vườn 4×4 có giọt nước lấp lánh, đá cuội và mầm cây non đang chờ Robot ghé thăm.',
    illustrationEmoji: '🤖🌱',
    gentleHint: 'Bé nhìn vị trí giọt nước trước rồi ghép mũi tên đi tới đó, sau đó mới rẽ xuống mầm cây nhé!',
    offlineExtension: 'Xếp thảm ô vuông ở lớp với vật cản bằng khối xốp để bé tự đặt thẻ mũi tên dẫn bạn Robot đi qua.',
    linkedActivityIds: ['w10-deep-robot-45-seed', 'w10-robot-1', 'w10-robot-5'],
  },

  // =========================================================================
  // ĐỘ TUỔI 5–6 TUỔI (MẪU GIÁO LỚN – CHUẨN BỊ TÂM THẾ VÀO LỚP MỘT)
  // =========================================================================
  {
    id: 'map-56-math',
    ageGroup: '5-6',
    domain: 'toan_hoc',
    worldId: 1,
    title: 'Tách – gộp trực quan trong phạm vi 10 và đo độ dài bằng một đơn vị đo',
    educationalGoal: 'Hoàn thiện biểu tượng số lượng trong phạm vi 10 và kỹ năng đo lường sơ đẳng qua trải nghiệm trực quan.',
    coreContent: 'Thêm bớt/tách gộp trực quan nhóm 8–10 quả cam, đo chiều dài chiếc cầu bằng số khối gỗ xếp liền nhau.',
    difficulty: 'thu_suc',
    interactionModes: 'Thêm bớt đồ vật trực quan, đếm đơn vị đo và so sánh không dùng phép tính lớp Một.',
    sampleVoiceInstruction: 'Sơn Ca xếp các khối gỗ liền nhau để đo chiếc cầu. Bé đếm xem chiếc cầu dài bằng mấy khối gỗ nhé!',
    illustrationCue: 'Giỏ 8 quả cam chia bạn và chiếc cầu gỗ đo bằng 5 khối lập phương liền nhau.',
    illustrationEmoji: '🏰🍊',
    gentleHint: 'Bé đếm tiếp từ 5 trở đi hoặc chỉ tay đếm từng khối gỗ từ trái sang phải nhé!',
    offlineExtension: 'Bé dùng que tính hoặc gang tay đo chiều dài mặt bàn, quyển sách và tách 8–10 hạt đậu thành 2 nhóm theo nhiều cách.',
    linkedActivityIds: ['w1-deep-split-8-56', 'w1-deep-measure-unit-56', 'w1-num-10'],
  },
  {
    id: 'map-56-lang',
    ageGroup: '5-6',
    domain: 'ngon_ngu',
    worldId: 2,
    title: 'Nhận biết tự nhiên 29 chữ cái tiếng Việt và kể chuyện mạch lạc theo 4 tranh',
    educationalGoal: 'Phát triển khả năng diễn đạt câu trọn vẹn, kể chuyện theo trình tự thời gian và làm quen đủ 29 chữ cái qua trò chơi.',
    coreContent: 'Sắp xếp 4 tranh kể chuyện hành trình hạt đậu, khám phá 29 chữ cái tiếng Việt qua hình ảnh thân quen, tô nét cơ bản.',
    difficulty: 'thu_suc',
    interactionModes: 'Sắp xếp trình tự 4 tranh, nghe kể truyện tương tác, tô nét cơ bản trên bảng vẽ.',
    sampleVoiceInstruction: 'Bé hãy xếp 4 bức tranh theo đúng thứ tự lớn lên của cây đậu, rồi kể thành câu chuyện ngắn cho cô nghe nhé!',
    illustrationCue: 'Chuỗi 4 tranh hạt đậu nảy mầm nở hoa và khu vườn 29 chữ cái tiếng Việt tươi sáng.',
    illustrationEmoji: '🌳📖',
    gentleHint: 'Mình bắt đầu từ lúc gieo hạt nhỏ vào đất ẩm, sau đó tưới nước để mầm xanh vươn lên bé nhé!',
    offlineExtension: 'Cho bé tự vẽ 4 bức tranh về một buổi đi chơi cùng gia đình rồi kể lại cho các bạn trong lớp nghe.',
    linkedActivityIds: ['w2-deep-story-seq-56', 'w2-letter-d', 'w11-trace-3'],
  },
  {
    id: 'map-56-logic',
    ageGroup: '5-6',
    domain: 'tu_duy',
    worldId: 3,
    title: 'Suy luận nguyên nhân – kết quả và bảng logic kết hợp 2 thuộc tính',
    educationalGoal: 'Rèn tư duy suy luận nhân – quả gần gũi đời sống và khả năng kết hợp đồng thời hình dạng – màu sắc.',
    coreContent: 'Ghép cặp tình huống nguyên nhân – kết quả, tìm ô còn thiếu trên bảng 2×2 hình – màu, mê cung 5×5 nâng cao.',
    difficulty: 'thu_suc',
    interactionModes: 'Nối cặp nhân – quả, hoàn thành bảng logic hình màu, tìm đường mê cung 5×5.',
    sampleVoiceInstruction: 'Bé hãy nối mỗi tình huống bên trái với kết quả hoặc cách xử lý thật hợp lý bên phải nhé!',
    illustrationCue: 'Mưa rào – chiếc ô, chậu cây – bình tưới và bảng ma trận trái tim – ngôi sao sắc màu.',
    illustrationEmoji: '🌈💡',
    gentleHint: 'Bé nhìn hàng ngang xem màu gì và nhìn cột dọc xem hình gì để ghép lại nhé!',
    offlineExtension: 'Đặt câu hỏi gợi mở “Điều gì sẽ xảy ra nếu...?” trong sinh hoạt và cùng bé vẽ bảng logic 2×2 trên giấy.',
    linkedActivityIds: ['w3-deep-cause-effect-56', 'w3-deep-matrix-56', 'w3-maze-5'],
  },
  {
    id: 'map-56-stem',
    ageGroup: '5-6',
    domain: 'kham_pha_khoa_hoc',
    worldId: 4,
    title: 'Thí nghiệm STEM 5 bước về lực gió, ánh sáng, nước và bảo vệ môi trường',
    educationalGoal: 'Hình thành phong cách khám phá khoa học chủ động: biết đặt câu hỏi, dự đoán, thử nghiệm và chia sẻ phát hiện.',
    coreContent: 'Thí nghiệm sức gió làm xoay chong chóng, ánh sáng – bóng tối, phân loại rác tái chế và trồng cây xanh.',
    difficulty: 'thu_suc',
    interactionModes: 'Mô phỏng thí nghiệm STEM 5 bước (Quan sát – Dự đoán – Thử nghiệm – Chia sẻ – Ứng dụng).',
    sampleVoiceInstruction: 'Chào mừng nhà khoa học nhí đến với thí nghiệm Sức gió kỳ diệu! Bé dự đoán vật nào sẽ quay tít khi gió thổi nhé!',
    illustrationCue: 'Chong chóng giấy nhiều màu, lông vũ, thuyền buồm nhỏ và làn gió mát trên sân trường.',
    illustrationEmoji: '🧪🌬️',
    gentleHint: 'Những vật nhẹ hoặc có cánh đón gió sẽ chuyển động thật vui khi có làn gió thổi qua đấy!',
    offlineExtension: 'Cùng bé gấp chong chóng giấy mang ra sân đón gió hoặc chơi thổi bóng bàn qua ống hút trên mặt bàn.',
    linkedActivityIds: ['w4-deep-stem-wind-pinwheel-56', 'w4-stem-light-shadow', 'w4-stem-recycle'],
  },
  {
    id: 'map-56-robot-ready',
    ageGroup: '5-6',
    domain: 'ky_nang_lop_mot',
    worldId: 10,
    title: 'Tư duy sửa lỗi đường đi Robot & Tâm thế tự tin sẵn sàng vào lớp Một',
    educationalGoal: 'Phát triển khả năng kiểm tra, sửa bước đi chưa phù hợp và rèn kỹ năng tự phục vụ, hòa đồng chuẩn bị vào lớp Một.',
    coreContent: 'Chế độ tìm và sửa 1 bước mũi tên cho Robot vượt vũng nước; sắp xếp cặp sách, góc học tập và ứng xử lịch sự cùng bạn.',
    difficulty: 'thu_suc',
    interactionModes: 'Gỡ lỗi chuỗi mũi tên Robot không cần viết mã, hoạt động chuẩn bị tâm thế vào lớp Một.',
    sampleVoiceInstruction: 'Ôi, dãy mũi tên của Robot đang bị nhầm một bước! Bé giúp Robot sửa lại đường đi đến cầu vồng nhé!',
    illustrationCue: 'Chú Robot thân thiện bên cầu vồng, chiếc cặp sách gọn gàng và lớp học ấm áp đầy niềm vui.',
    illustrationEmoji: '🤖🎒',
    gentleHint: 'Bé thử bấm Chạy xem Robot vướng ở ô nào rồi sửa đúng mũi tên ở bước đó nhé!',
    offlineExtension: 'Cho bé tự chuẩn bị ba lô đi học mỗi tối và chơi trò đóng vai “Ngày đầu tiên đến trường tiểu học thật vui”.',
    linkedActivityIds: ['w10-deep-robot-56-debug', 'w11-pack-1', 'w11-pack-4'],
  },
];
