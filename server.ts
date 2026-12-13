import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

function getGeminiApiKey(): string | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    return null;
  }
  return apiKey.trim();
}

const initialApiKey = getGeminiApiKey();

// Shared module-scope Gemini clients
const sharedAi: GoogleGenAI | null = initialApiKey
  ? new GoogleGenAI({
      apiKey: initialApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Dedicated v1beta client required for Gemini 3.8 TTS speechMetadata & speechConfig
const ttsAi: GoogleGenAI | null = initialApiKey
  ? new GoogleGenAI({
      apiKey: initialApiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function getGeminiClient(): GoogleGenAI | null {
  if (sharedAi) return sharedAi;
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsClient(): GoogleGenAI | null {
  if (ttsAi) return ttsAi;
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Lightweight in-memory LRU cache for preschool TTS audio clips (greetings, numbers, instructions)
const TTS_CACHE_LIMIT = 180;
const ttsAudioCache = new Map<string, Buffer>();

function getCachedTts(key: string): Buffer | undefined {
  const hit = ttsAudioCache.get(key);
  if (!hit) return undefined;
  // Refresh LRU order
  ttsAudioCache.delete(key);
  ttsAudioCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, wavBuffer: Buffer) {
  if (ttsAudioCache.size >= TTS_CACHE_LIMIT) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, wavBuffer);
}

type SpeechTone = 'greeting' | 'instruction' | 'question' | 'hint' | 'encouragement' | 'story';

function buildSpeechStyle(lang: 'vi-VN' | 'en-US', tone: SpeechTone): string {
  if (lang === 'en-US') {
    return 'Warm, slow, crystal-clear female preschool English teacher speaking gently and playfully for young children ages 3 to 6.';
  }
  switch (tone) {
    case 'greeting':
      return 'Giọng nữ cô giáo mầm non Việt Nam ngọt ngào, ấm áp, tươi vui, phát âm tiếng Việt chuẩn thật rõ ràng, chậm rãi, trìu mến khi chào đón trẻ 3 đến 6 tuổi.';
    case 'question':
      return 'Giọng nữ cô giáo mầm non Việt Nam dịu dàng, rõ từng tiếng, tốc độ chậm vừa, nhấn giọng nhẹ nhàng dễ nghe khi đặt câu hỏi cho trẻ mầm non.';
    case 'hint':
      return 'Giọng nữ cô giáo mầm non Việt Nam nhẹ nhàng, kiên nhẫn, ân cần, phát âm chậm rõ và khích lệ để giúp trẻ tự tin quan sát.';
    case 'encouragement':
      return 'Giọng nữ cô giáo mầm non Việt Nam vui tươi, ấm áp, đầy yêu thương, khen ngợi và động viên nhẹ nhàng, phát âm rõ ràng, không quá to gây giật mình.';
    case 'story':
      return 'Giọng nữ cô giáo mầm non Việt Nam kể chuyện truyền cảm, êm dịu, ngắt nghỉ tự nhiên, phát âm tiếng Việt chuẩn và thật dễ nghe cho trẻ nhỏ.';
    case 'instruction':
    default:
      return 'Giọng nữ cô giáo mầm non Việt Nam ấm áp, thân thiện, phát âm tiếng Việt chuẩn từng từ thật rõ ràng, nhịp điệu chậm rãi dễ hiểu cho trẻ 3 đến 6 tuổi.';
  }
}

app.get('/api/ai/status', (_req, res) => {
  const available = getGeminiClient() !== null;
  res.json({ available });
});

app.get('/api/tts/status', (_req, res) => {
  const available = getTtsClient() !== null;
  res.json({ available });
});

app.post('/api/tts', async (req, res) => {
  const client = getTtsClient();
  if (!client) {
    res.status(503).json({ error: 'TTS service unavailable' });
    return;
  }

  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const lang: 'vi-VN' | 'en-US' = req.body?.lang === 'en-US' ? 'en-US' : 'vi-VN';
  const validTones: SpeechTone[] = [
    'greeting',
    'instruction',
    'question',
    'hint',
    'encouragement',
    'story',
  ];
  const tone: SpeechTone = validTones.includes(req.body?.tone) ? req.body.tone : 'instruction';

  if (!rawText) {
    res.status(400).json({ error: 'Empty text' });
    return;
  }

  const safeText = rawText.slice(0, 500);
  const cacheKey = `${lang}|${tone}|${safeText}`;
  const cached = getCachedTts(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(cached);
    return;
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: safeText,
              speechMetadata: {
                style: buildSpeechStyle(lang, tone),
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Kore',
            },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      res.status(502).json({ error: 'No audio generated' });
      return;
    }

    // Unary generateContent returns a complete WAV file (24kHz mono 16-bit)
    const wavBuffer = Buffer.from(base64Audio, 'base64');
    setCachedTts(cacheKey, wavBuffer);

    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(wavBuffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'TTS generation failed';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/teacher-assist', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Trợ lý AI hiện chưa được kết nối khóa dịch vụ trên máy chủ. Cô vẫn có thể dùng Kho mẫu sư phạm có sẵn bên dưới để sáng tạo học liệu ngay nhé!',
    });
    return;
  }

  const {
    taskType = 'game',
    ageGroup = '4-5',
    topic = 'Thế giới động vật',
    educationalGoal = '',
    extraNotes = '',
  } = req.body ?? {};

  const systemInstruction = `Bạn là chuyên gia giáo dục mầm non Việt Nam có 20 năm kinh nghiệm, hỗ trợ cô giáo xây dựng học liệu số cho trẻ từ 3 đến 6 tuổi theo Chương trình Giáo dục mầm non Việt Nam.
QUY TẮC BẮT BUỘC:
- Chỉ dùng tiếng Việt chuẩn, trong sáng, ấm áp, gần gũi với trẻ mầm non.
- Tuyệt đối không dùng các từ quản lý/kỹ thuật/đánh giá tiêu cực (không dùng: Dashboard, KPI, Admin, User, Ranking, thất bại, học kém, không đạt, thua cuộc, chỉ số IQ).
- Không dạy trước chương trình tiểu học.
- Đảm bảo đáp án chính xác 100%, rõ ràng, chỉ có 1 đáp án đúng duy nhất không gây mơ hồ cho câu hỏi chọn hình.
- Mọi lựa chọn cần kèm 1 biểu tượng emoji trực quan, dễ nhận biết với trẻ nhỏ.
- Luôn gợi ý 1 hoạt động trải nghiệm thực tế an toàn ngoài màn hình để cô và gia đình cùng làm với trẻ.`;

  try {
    if (taskType === 'story') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Hãy sáng tác một câu chuyện giáo dục mầm non tương tác ngắn gọn, ấm áp cho trẻ độ tuổi ${ageGroup} tuổi về chủ đề "${topic}". Mục đích giáo dục: ${educationalGoal || 'Nuôi dưỡng lòng nhân ái, sự tò mò và ngôn ngữ mạch lạc'}. Ghi chú thêm của cô: ${extraNotes || 'Không có'}. Gồm 3 trang ngắn, mỗi trang 2-3 câu dịu dàng, kèm 1 câu hỏi gợi mở và 1 hoạt động trải nghiệm thực tế.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              educationalGoal: { type: Type.STRING },
              voiceInstruction: { type: Type.STRING },
              pages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneTitle: { type: Type.STRING },
                    emojiScene: { type: Type.STRING },
                    narration: { type: Type.STRING },
                    promptQuestion: { type: Type.STRING },
                  },
                  required: ['sceneTitle', 'emojiScene', 'narration', 'promptQuestion'],
                },
              },
              reflectionQuestion: { type: Type.STRING },
              reflectionOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    emoji: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN },
                  },
                  required: ['label', 'emoji', 'isCorrect'],
                },
              },
              encouragementText: { type: Type.STRING },
              offlineExtension: { type: Type.STRING },
            },
            required: [
              'title',
              'educationalGoal',
              'voiceInstruction',
              'pages',
              'reflectionQuestion',
              'reflectionOptions',
              'encouragementText',
              'offlineExtension',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ taskType: 'story', result: parsed });
      return;
    }

    if (taskType === 'observation_summary') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Dựa trên những ghi chép quan sát thực tế sau đây của cô giáo về một bạn nhỏ độ tuổi ${ageGroup} tuổi: "${extraNotes || topic}". Hãy viết gợi ý tổng hợp nhận xét sư phạm nhẹ nhàng, tôn trọng sự khác biệt, không so sánh trẻ, không kết luận về sức khỏe hay năng lực bẩm sinh. Chia rõ 3 phần: Điều bé đã làm được, Điều bé cần luyện thêm nhẹ nhàng, và Gợi ý hoạt động tiếp theo cùng gia đình.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.STRING },
              gentlePractice: { type: Type.STRING },
              nextActivitySuggestion: { type: Type.STRING },
              parentNote: { type: Type.STRING },
            },
            required: ['strengths', 'gentlePractice', 'nextActivitySuggestion', 'parentNote'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ taskType: 'observation_summary', result: parsed });
      return;
    }

    // Default: interactive game / STEM / situational activity
    const modePromptMap: Record<string, string> = {
      game: `Tạo 1 trò chơi tương tác chạm chọn hình ảnh phù hợp cho trẻ ${ageGroup} tuổi theo chủ đề "${topic}".`,
      stem: `Tạo 1 hoạt động khám phá STEM gần gũi, an toàn cho trẻ ${ageGroup} tuổi về chủ đề "${topic}", có câu hỏi dự đoán trực quan và thí nghiệm thực tế đơn giản.`,
      offline: `Tạo 1 hoạt động trải nghiệm kết hợp trò chơi gợi mở trên màn hình và hoạt động không cần màn hình cho trẻ ${ageGroup} tuổi về chủ đề "${topic}".`,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `${modePromptMap[taskType] || modePromptMap.game} Mục đích giáo dục: ${educationalGoal || 'Khơi gợi trí tò mò, quan sát và giao tiếp tự tin'}. Ghi chú của cô: ${extraNotes || 'Không có'}. Tạo đúng 3 hoặc 4 lựa chọn, trong đó chỉ có DUY NHẤT 1 lựa chọn có isCorrect = true.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            educationalGoal: { type: Type.STRING },
            voiceInstruction: { type: Type.STRING },
            questionPrompt: { type: Type.STRING },
            visualCueEmoji: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  emoji: { type: Type.STRING },
                  isCorrect: { type: Type.BOOLEAN },
                },
                required: ['label', 'emoji', 'isCorrect'],
              },
            },
            hintText: { type: Type.STRING },
            encouragementText: { type: Type.STRING },
            offlineExtension: { type: Type.STRING },
          },
          required: [
            'title',
            'educationalGoal',
            'voiceInstruction',
            'questionPrompt',
            'visualCueEmoji',
            'options',
            'hintText',
            'encouragementText',
            'offlineExtension',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ taskType, result: parsed });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Không thể kết nối trợ lý AI lúc này.';
    res.status(502).json({
      error: `Chưa thể tạo gợi ý từ trợ lý AI (${message}). Cô có thể kiểm tra kết nối hoặc chọn mẫu sư phạm có sẵn bên dưới.`,
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SON CA SMART KIDS AI – Thế giới học tập của bé đang sẵn sàng tại http://localhost:${PORT}`);
  });
}

startServer();
