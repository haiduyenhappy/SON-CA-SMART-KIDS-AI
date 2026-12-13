import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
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

// Dedicated v1beta client required for Gemini TTS speechMetadata & speechConfig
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

// ============================================================================
// SON CA VOICE – LỜI CÔ DỊU DÀNG (SERVER ENGINE + PERSISTENT DISK CACHE)
// ============================================================================

const VOICE_CACHE_DIR = path.resolve(__dirname, '.cache', 'sonca-voice');
try {
  fs.mkdirSync(VOICE_CACHE_DIR, { recursive: true });
} catch {
  // Non-fatal if filesystem is read-only; falls back cleanly to memory LRU cache
}

const TTS_CACHE_LIMIT = 480;
const ttsAudioCache = new Map<string, Buffer>();

// Separate session-only RAM cache for fallback female MP3s (NEVER persisted over Gemini Kore WAV disk cache!)
const TTS_FALLBACK_CACHE_LIMIT = 360;
const ttsFallbackCache = new Map<string, Buffer>();

// Deduplicate concurrent identical TTS requests so rapid taps never double-burn quota
const inFlightTtsRequests = new Map<
  string,
  Promise<{
    buffer: Buffer;
    contentType: 'audio/wav' | 'audio/mpeg';
    tier: 'gemini-kore' | 'google-female-fallback';
    model: string;
    cacheStatus: string;
  }>
>();

function isValidWavBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 48 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  );
}

function isValidMp3Buffer(buf: Buffer): boolean {
  if (buf.length < 128) return false;
  // ID3v2 header or MPEG audio frame sync (0xFF 0xE0..0xFF)
  const isId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const isMpegFrame = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  return isId3 || isMpegFrame;
}

// Wrap raw 16-bit mono little-endian PCM (e.g. audio/L16;codec=pcm;rate=24000) into a standard WAV file
function wrapPcmAsWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function ensurePlayableWav(rawBuffer: Buffer, mimeType?: string): Buffer | null {
  if (rawBuffer.length < 32) return null;
  // Already a complete WAV file (Gemini 3.8 unary default)
  if (isValidWavBuffer(rawBuffer)) {
    return rawBuffer;
  }
  // Raw PCM (e.g. audio/L16;codec=pcm;rate=24000) -> wrap with 44-byte RIFF/WAVE header
  const mt = (mimeType || '').toLowerCase();
  if (!mt || mt.includes('l16') || mt.includes('pcm') || mt.includes('audio/raw')) {
    const rateMatch = mt.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
    const wrapped = wrapPcmAsWav(rawBuffer, sampleRate, 1, 16);
    return isValidWavBuffer(wrapped) ? wrapped : null;
  }
  return null;
}

function diskPathForCacheKey(key: string): string {
  const hash = crypto.createHash('sha256').update(key).digest('hex').slice(0, 32);
  return path.join(VOICE_CACHE_DIR, `${hash}.wav`);
}

function getCachedTts(key: string): { buffer: Buffer; source: 'HIT-MEM' | 'HIT-DISK' } | undefined {
  const hit = ttsAudioCache.get(key);
  if (hit && isValidWavBuffer(hit)) {
    ttsAudioCache.delete(key);
    ttsAudioCache.set(key, hit);
    return { buffer: hit, source: 'HIT-MEM' };
  }
  try {
    const fp = diskPathForCacheKey(key);
    if (fs.existsSync(fp)) {
      const diskBuf = fs.readFileSync(fp);
      if (isValidWavBuffer(diskBuf)) {
        setCachedTts(key, diskBuf, false);
        return { buffer: diskBuf, source: 'HIT-DISK' };
      }
    }
  } catch {
    // Ignore disk read failure
  }
  return undefined;
}

function setCachedTts(key: string, wavBuffer: Buffer, writeDisk = true) {
  if (ttsAudioCache.size >= TTS_CACHE_LIMIT) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, wavBuffer);
  if (writeDisk) {
    try {
      fs.writeFileSync(diskPathForCacheKey(key), wavBuffer);
    } catch {
      // Ignore disk write failure
    }
  }
}

function getCachedFallbackMp3(key: string): Buffer | undefined {
  const hit = ttsFallbackCache.get(key);
  if (!hit) return undefined;
  ttsFallbackCache.delete(key);
  ttsFallbackCache.set(key, hit);
  return hit;
}

function setCachedFallbackMp3(key: string, mp3Buffer: Buffer) {
  if (ttsFallbackCache.size >= TTS_FALLBACK_CACHE_LIMIT) {
    const oldestKey = ttsFallbackCache.keys().next().value;
    if (oldestKey) ttsFallbackCache.delete(oldestKey);
  }
  ttsFallbackCache.set(key, mp3Buffer);
}

// Split long narration cleanly at punctuation/word boundaries <= 175 chars for reliable MP3 synthesis
function splitSpeechChunks(text: string, maxLen = 175): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  let remaining = clean;

  while (remaining.length > maxLen) {
    const slice = remaining.slice(0, maxLen);
    let cut = Math.max(
      slice.lastIndexOf('. '),
      slice.lastIndexOf('! '),
      slice.lastIndexOf('? '),
      slice.lastIndexOf('; '),
      slice.lastIndexOf(', ')
    );
    if (cut < Math.floor(maxLen * 0.45)) {
      cut = slice.lastIndexOf(' ');
    }
    if (cut <= 0) {
      cut = maxLen;
    } else {
      cut += 1;
    }
    const piece = remaining.slice(0, cut).trim();
    if (piece) chunks.push(piece);
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

// Seamless server-side female Vietnamese/English MP3 fallback when Gemini Free-Tier daily quota is exhausted
async function synthesizeGoogleFemaleFallbackMp3(
  text: string,
  lang: 'vi-VN' | 'en-US'
): Promise<Buffer | null> {
  const tl = lang === 'en-US' ? 'en' : 'vi';
  const chunks = splitSpeechChunks(text, 175);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${encodeURIComponent(
      tl
    )}&q=${encodeURIComponent(chunk)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const buf = Buffer.from(await resp.arrayBuffer());
      if (!isValidMp3Buffer(buf)) return null;
      buffers.push(buf);
    } catch {
      clearTimeout(timer);
      return null;
    }
  }

  if (buffers.length === 0) return null;
  const combined = Buffer.concat(buffers);
  return isValidMp3Buffer(combined) ? combined : null;
}

function countDiskCachedClips(): number {
  try {
    return fs.readdirSync(VOICE_CACHE_DIR).filter((f) => f.endsWith('.wav')).length;
  } catch {
    return 0;
  }
}

type SpeechTone =
  | 'greeting'
  | 'instruction'
  | 'question'
  | 'hint'
  | 'encouragement'
  | 'support'
  | 'story'
  | 'stem'
  | 'relax'
  | 'literacy';

const SONCA_BASE_VI_VOICE_STYLE =
  'Bạn là một cô giáo mầm non Việt Nam có giọng nói miền Nam nhẹ nhàng, ngọt ngào, trong trẻo và ấm áp. Hãy trò chuyện với trẻ từ 3 đến 6 tuổi bằng giọng nói tự nhiên, dịu dàng, kiên nhẫn và đầy tình yêu thương. Phát âm rõ ràng từng tiếng, tốc độ chậm vừa phải, có khoảng nghỉ hợp lý. Khi hướng dẫn, hãy ân cần. Khi kể chuyện, hãy truyền cảm. Khi động viên, hãy vui tươi và chân thành. Hãy tạo cảm giác như cô giáo đang ngồi bên cạnh và trực tiếp trò chuyện với bé.';

function buildSpeechStyle(lang: 'vi-VN' | 'en-US', tone: SpeechTone): string {
  if (lang === 'en-US') {
    if (tone === 'literacy') {
      return 'Warm, very clear, gentle female preschool English teacher pronouncing each word and syllable clearly at a calm pace for children ages 3 to 6, cheerful and natural, never robotic.';
    }
    return 'Warm, gentle, cheerful female preschool English teacher speaking clearly at a comfortable child-friendly pace for ages 3 to 6, natural smile in voice, never rushed or robotic.';
  }

  switch (tone) {
    case 'greeting':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu chào đón vui tươi, gần gũi và ấm áp như cô giáo mỉm cười đón bé vào lớp.`;
    case 'question':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu đặt câu hỏi chậm rãi, rõ ràng, nhấn nhẹ từ khóa quan trọng và có khoảng nghỉ tự nhiên để bé lắng nghe và suy nghĩ.`;
    case 'hint':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu ân cần, kiên nhẫn, gợi mở nhẹ nhàng để giúp bé tự tin quan sát và tự tìm câu trả lời.`;
    case 'support':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu dịu dàng, vỗ về, không gây áp lực, khích lệ bé thử thêm một lần nữa đầy tin yêu.`;
    case 'encouragement':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu vui vẻ, tự hào và khích lệ chân thành sự cố gắng của bé, âm lượng êm dịu không gây giật mình.`;
    case 'story':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu kể chuyện truyền cảm, có nhịp điệu và giàu cảm xúc, ngắt nghỉ mạch lạc đầy lôi cuốn cho trẻ nhỏ.`;
    case 'stem':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu hào hứng nhẹ nhàng, khơi gợi sự tò mò và niềm vui khám phá khoa học cùng cô.`;
    case 'relax':
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu nhẹ nhàng, thư giãn và chậm rãi, nhắc bé nghỉ ngơi và vận động nhẹ đầy quan tâm.`;
    case 'literacy':
      return `${SONCA_BASE_VI_VOICE_STYLE} Đọc chậm rãi, phát âm chuẩn xác tuyệt đối từng chữ cái, thanh điệu và chữ số tiếng Việt thật tròn vành rõ chữ cho bé làm quen.`;
    case 'instruction':
    default:
      return `${SONCA_BASE_VI_VOICE_STYLE} Ngữ điệu hướng dẫn chậm rãi, rõ ràng, ân cần và kiên nhẫn từng bước.`;
  }
}

// Group closely related guidance tones for cache lookup so identical text never burns duplicate Gemini calls
function normalizeCacheTone(tone: SpeechTone): string {
  if (tone === 'question' || tone === 'hint') return 'instruction';
  return tone;
}

interface TtsModelCandidate {
  model: string;
  supportsSpeechMetadata: boolean;
}

// All candidates strictly use female voice 'Kore' on v1beta.
// Ordering prioritizes Gemini 3.8 TTS models (full speechMetadata style support + unary WAV),
// with automatic per-model 429 failover so quota exhaustion on one model never silences the app.
const TTS_MODEL_CANDIDATES: TtsModelCandidate[] = [
  { model: 'gemini-3.8-flash-tts', supportsSpeechMetadata: true },
  { model: 'gemini-3.8-flash-lite-tts', supportsSpeechMetadata: true },
  { model: 'gemini-2.5-flash-preview-tts', supportsSpeechMetadata: false },
];

const modelCooldownUntil = new Map<string, number>();
let lastWorkingTtsModel = 'gemini-3.8-flash-tts';

function isModelOnCooldown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function markModelRateLimited(model: string, errMessage: string) {
  // Parse retryDelay if present (cap cooldown at 20 minutes so recovery is automatic)
  const secMatch = errMessage.match(/retryDelay["']?\s*:\s*["']?(\d+)s/i);
  const parsedMs = secMatch ? Number(secMatch[1]) * 1000 : 10 * 60_000;
  const cooldownMs = Math.min(20 * 60_000, Math.max(60_000, parsedMs));
  modelCooldownUntil.set(model, Date.now() + cooldownMs);
}

app.get('/api/ai/status', (_req, res) => {
  const available = getGeminiClient() !== null;
  res.json({ available });
});

app.get('/api/tts/status', (_req, res) => {
  const available = getTtsClient() !== null;
  const readyModels = TTS_MODEL_CANDIDATES.filter((c) => !isModelOnCooldown(c.model)).map(
    (c) => c.model
  );
  res.json({
    available: true,
    geminiAvailable: available,
    engine: lastWorkingTtsModel,
    readyModels,
    fallbackAvailable: true,
    voiceName: 'Kore',
    voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
    cachedClips: Math.max(ttsAudioCache.size, countDiskCachedClips()),
    fallbackCachedClips: ttsFallbackCache.size,
  });
});

app.post('/api/tts', async (req, res) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
  const normalizedText = rawText
    .normalize('NFC')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const lang: 'vi-VN' | 'en-US' = req.body?.lang === 'en-US' ? 'en-US' : 'vi-VN';
  const validTones: SpeechTone[] = [
    'greeting',
    'instruction',
    'question',
    'hint',
    'encouragement',
    'support',
    'story',
    'stem',
    'relax',
    'literacy',
  ];
  const tone: SpeechTone = validTones.includes(req.body?.tone) ? req.body.tone : 'instruction';

  if (!normalizedText) {
    res.status(400).json({ error: 'Empty text' });
    return;
  }

  const safeText = normalizedText.slice(0, 500);
  const exactCacheKey = `v3|Kore|${lang}|${tone}|${safeText}`;
  const normalizedCacheKey = `v3|Kore|${lang}|${normalizeCacheTone(tone)}|${safeText}`;

  // Tier 1: Permanent Gemini Kore WAV cache (exact tone OR normalized guidance tone)
  const cached = getCachedTts(exactCacheKey) ?? getCachedTts(normalizedCacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-SonCa-Voice-Tier', 'gemini-kore');
    res.setHeader('X-SonCa-Voice-Cache', cached.source);
    res.setHeader('X-SonCa-Voice-Model', lastWorkingTtsModel);
    res.setHeader('X-SonCa-Voice-Name', 'Kore');
    res.send(cached.buffer);
    return;
  }

  // Deduplicate concurrent identical requests
  const existingJob = inFlightTtsRequests.get(normalizedCacheKey);
  if (existingJob) {
    try {
      const result = await existingJob;
      res.setHeader('Content-Type', result.contentType);
      res.setHeader('Cache-Control', result.tier === 'gemini-kore' ? 'public, max-age=86400' : 'public, max-age=900');
      res.setHeader('X-SonCa-Voice-Tier', result.tier);
      res.setHeader('X-SonCa-Voice-Cache', 'COALESCED');
      res.setHeader('X-SonCa-Voice-Model', result.model);
      res.setHeader('X-SonCa-Voice-Name', result.tier === 'gemini-kore' ? 'Kore' : 'Google-Female-VI');
      res.send(result.buffer);
      return;
    } catch {
      // Fall through to fresh attempt below
    }
  }

  const job = (async () => {
    const client = getTtsClient();
    let lastErrorMessage = 'TTS generation failed';
    let sawRateLimit = false;

    // Tier 2: Live Gemini AI female Kore voice (only try non-cooldown models so we never stall on known 429s)
    if (client) {
      const availableCandidates = TTS_MODEL_CANDIDATES.filter((c) => !isModelOnCooldown(c.model));

      for (const candidate of availableCandidates) {
        try {
          const part: { text: string; speechMetadata?: { style: string } } =
            candidate.supportsSpeechMetadata
              ? {
                  text: safeText,
                  speechMetadata: {
                    style: buildSpeechStyle(lang, tone),
                  },
                }
              : {
                  text: safeText,
                };

          const response = await client.models.generateContent({
            model: candidate.model,
            contents: [
              {
                role: 'user',
                parts: [part],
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

          const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          const base64Audio = inlineData?.data;

          if (!base64Audio) {
            lastErrorMessage = `Model ${candidate.model} returned empty audio`;
            continue;
          }

          const rawBuffer = Buffer.from(base64Audio, 'base64');
          const wavBuffer = ensurePlayableWav(rawBuffer, inlineData?.mimeType);

          if (!wavBuffer) {
            lastErrorMessage = `Model ${candidate.model} returned unsupported audio format (${inlineData?.mimeType || 'unknown'})`;
            continue;
          }

          lastWorkingTtsModel = candidate.model;
          setCachedTts(normalizedCacheKey, wavBuffer, true);
          if (exactCacheKey !== normalizedCacheKey) {
            setCachedTts(exactCacheKey, wavBuffer, false);
          }

          return {
            buffer: wavBuffer,
            contentType: 'audio/wav' as const,
            tier: 'gemini-kore' as const,
            model: candidate.model,
            cacheStatus: 'MISS',
          };
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'TTS generation failed';
          lastErrorMessage = `[${candidate.model}] ${message}`;
          const isRateLimited = /429|RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(message);
          if (isRateLimited) {
            sawRateLimit = true;
            markModelRateLimited(candidate.model, message);
          }
        }
      }
    }

    // Tier 3: Seamless female Vietnamese/English MP3 fallback so EVERY speaker button loads audio reliably
    // even when Gemini Free Tier daily quota (10 req/day/model) is temporarily exhausted.
    const fallbackKey = `fb|${lang}|${safeText}`;
    const cachedFb = getCachedFallbackMp3(fallbackKey);
    if (cachedFb) {
      return {
        buffer: cachedFb,
        contentType: 'audio/mpeg' as const,
        tier: 'google-female-fallback' as const,
        model: 'google-female-tts-fallback',
        cacheStatus: 'HIT-FALLBACK',
      };
    }

    const fbMp3 = await synthesizeGoogleFemaleFallbackMp3(safeText, lang);
    if (fbMp3) {
      setCachedFallbackMp3(fallbackKey, fbMp3);
      return {
        buffer: fbMp3,
        contentType: 'audio/mpeg' as const,
        tier: 'google-female-fallback' as const,
        model: 'google-female-tts-fallback',
        cacheStatus: 'MISS-FALLBACK',
      };
    }

    const err = new Error(lastErrorMessage) as Error & { statusCode?: number };
    err.statusCode = sawRateLimit ? 429 : 502;
    throw err;
  })();

  inFlightTtsRequests.set(normalizedCacheKey, job);

  try {
    const result = await job;
    res.setHeader('Content-Type', result.contentType);
    res.setHeader(
      'Cache-Control',
      result.tier === 'gemini-kore' ? 'public, max-age=86400' : 'public, max-age=900'
    );
    res.setHeader('X-SonCa-Voice-Tier', result.tier);
    res.setHeader('X-SonCa-Voice-Cache', result.cacheStatus);
    res.setHeader('X-SonCa-Voice-Model', result.model);
    res.setHeader(
      'X-SonCa-Voice-Name',
      result.tier === 'gemini-kore' ? 'Kore' : 'Google-Female-VI'
    );
    res.send(result.buffer);
  } catch (err: unknown) {
    const e = err as Error & { statusCode?: number };
    res.status(e.statusCode || 502).json({
      error: e.message || 'TTS generation failed',
      code: e.statusCode === 429 ? 'QUOTA_EXHAUSTED' : 'TTS_UPSTREAM_FAILED',
    });
  } finally {
    inFlightTtsRequests.delete(normalizedCacheKey);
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
