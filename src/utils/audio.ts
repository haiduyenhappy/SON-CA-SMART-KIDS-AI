// SON CA VOICE – LỜI CÔ DỊU DÀNG
// Unified female preschool teacher voice engine, gentle auto-ducking background music,
// and soft Web Audio API interaction effects crafted for children ages 3–6.
// Strict guarantees:
// 1. NEVER uses a male voice (strict female-only fallback filter).
// 2. NEVER overlaps two voice lines (single-channel session cancellation).
// 3. NEVER auto-plays audio or background music before user interaction.
// 4. Auto-ducks background music softly while the teacher voice speaks.

export type SpeechTone =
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

export interface VoiceStatus {
  mode: 'gemini-ai' | 'browser-female' | 'visual-only';
  voiceLabel: string;
  detail: string;
  notice?: string;
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Warm, low-pass smoothed gentle tone with soft attack (never clicks or startles)
export function playGentleTone(
  freq: number,
  duration = 0.22,
  type: OscillatorType = 'sine',
  volume = 0.1,
  enabled = true,
  endFreq?: number
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const safeVol = Math.min(volume, 0.13);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.85);
    }

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(safeVol, now + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  } catch {
    // Ignore audio context block before first user gesture
  }
}

// 1. Soft wooden marimba tap when selecting an option
export function playTapSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(523.25, 0.11, 'sine', 0.09, true, 587.33);
}

// 2. Soft bubble lift when picking/dragging an item
export function playDragPickSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(440, 0.12, 'sine', 0.08, true, 587.33);
}

// 3. Warm wooden tuck-in when dropping/placing an item in the right basket
export function playDropPlaceSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(523.25, 0.14, 'triangle', 0.095, true);
  setTimeout(() => playGentleTone(659.25, 0.18, 'sine', 0.095, true), 85);
}

// 4. Sparkling harp chime when matching a pair or assembling a puzzle piece
export function playPairMatchSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.095, true), idx * 75);
  });
}

// 5. Ascending pentatonic xylophone for counting objects (1–10)
export function playCountSound(step: number, enabled = true) {
  if (!enabled) return;
  const pentatonic = [
    523.25, // 1: C5
    587.33, // 2: D5
    659.25, // 3: E5
    783.99, // 4: G5
    880.0, // 5: A5
    1046.5, // 6: C6
    1174.66, // 7: D6
    1318.51, // 8: E6
    1567.98, // 9: G6
    1760.0, // 10: A6
  ];
  const freq = pentatonic[(Math.max(1, step) - 1) % pentatonic.length];
  playGentleTone(freq, 0.22, 'triangle', 0.1, true);
}

// 6. Rainbow ascending shimmer when completing a pattern or sequence
export function playPatternCompleteSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.095, true), idx * 70);
  });
}

// 7. Cute soft friendly robot step beep-boop
export function playRobotStepSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(392.0, 0.09, 'triangle', 0.075, true, 523.25);
}

// 8. Star twinkle when robot picks up a collectible on the grid
export function playRobotCollectSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(659.25, 0.15, 'sine', 0.095, true);
  setTimeout(() => playGentleTone(880.0, 0.18, 'sine', 0.095, true), 90);
}

// 9. Tailored gentle STEM experiment sound (water splash, color swirl, plant sprout, breeze)
export function playExperimentActionSound(
  kind: 'water' | 'mix' | 'grow' | 'wind' | 'sparkle',
  enabled = true
) {
  if (!enabled) return;
  if (kind === 'water') {
    playGentleTone(560, 0.12, 'sine', 0.09, true, 340);
    setTimeout(() => playGentleTone(420, 0.16, 'sine', 0.08, true, 680), 95);
  } else if (kind === 'grow') {
    [440, 554.37, 659.25].forEach((n, idx) => {
      setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.09, true), idx * 95);
    });
  } else if (kind === 'wind') {
    playGentleTone(493.88, 0.28, 'sine', 0.075, true, 587.33);
  } else {
    [523.25, 659.25, 783.99].forEach((n, idx) => {
      setTimeout(() => playGentleTone(n, 0.22, 'triangle', 0.09, true), idx * 80);
    });
  }
}

// 10. Warm, non-punitive gentle nudge when trying again (never a harsh buzzer)
export function playGentleTryAgain(enabled = true) {
  if (!enabled) return;
  playGentleTone(349.23, 0.17, 'sine', 0.07, true);
  setTimeout(() => playGentleTone(329.63, 0.2, 'sine', 0.065, true), 125);
}

// 11. Warm 3-note chime for a right choice
export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'triangle', 0.098, true), idx * 90);
  });
}

// 12. Single joyful soft celebration melody (triggered ONCE on activity completion)
export function playCelebrationMelody(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.28, 'triangle', 0.1, true), idx * 105);
  });
}

export function playInstrumentSound(
  instrument: 'xylophone' | 'drum' | 'bell' | 'flute' | 'piano',
  freq = 523.25,
  enabled = true
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    if (instrument === 'drum') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    if (instrument === 'bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 1.5, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    } else if (instrument === 'flute') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    } else if (instrument === 'piano') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  } catch {
    // noop
  }
}

/* ============================================================================
   GENTLE PRESCHOOL BACKGROUND MUSIC-BOX LOOP WITH AUTOMATIC VOICE DUCKING
   Never auto-plays before user activates "Nhạc vui của bé".
   Smoothly ducks to ~22% volume while the teacher voice speaks.
   ============================================================================ */

let bgMusicTimer: number | null = null;
let bgMasterGain: GainNode | null = null;
let bgMusicEnabled = false;
let bgBaseVolume = 0.22;
let bgStepIdx = 0;
let bgRestoreTimeout: number | null = null;

// Soothing C-major pentatonic preschool lullaby / music-box pattern
const BG_MELODY_NOTES: (number | null)[] = [
  523.25, null, 659.25, 587.33,
  523.25, null, 440.0, null,
  392.0, null, 440.0, 523.25,
  587.33, null, null, null,
  659.25, null, 783.99, 659.25,
  587.33, null, 523.25, null,
  440.0, 523.25, 587.33, null,
  523.25, null, null, null,
];

const BG_BASS_NOTES: (number | null)[] = [
  261.63, null, null, null,
  261.63, null, null, null,
  196.0, null, null, null,
  293.66, null, null, null,
  261.63, null, null, null,
  220.0, null, null, null,
  174.61, null, 196.0, null,
  261.63, null, null, null,
];

function applyBgDuckingGain(speaking: boolean) {
  if (!bgMasterGain || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const clampedBase = Math.min(0.55, Math.max(0.05, bgBaseVolume));
    // Soft absolute gain ceiling so background music is ALWAYS gentle & soothing
    const target = bgMusicEnabled
      ? clampedBase * 0.22 * (speaking ? 0.22 : 1.0)
      : 0.0001;
    bgMasterGain.gain.cancelScheduledValues(now);
    bgMasterGain.gain.setValueAtTime(Math.max(0.0001, bgMasterGain.gain.value), now);
    bgMasterGain.gain.linearRampToValueAtTime(target, now + (speaking ? 0.14 : 0.45));
  } catch {
    // noop
  }
}

function playBgNote(freq: number, duration: number, relativeVol: number, wave: OscillatorType) {
  const ctx = audioCtx;
  if (!ctx || !bgMasterGain || ctx.state !== 'running') return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0008, now);
    noteGain.gain.linearRampToValueAtTime(relativeVol, now + 0.05);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(bgMasterGain);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  } catch {
    // noop
  }
}

export function stopBackgroundMusic() {
  bgMusicEnabled = false;
  if (bgMusicTimer !== null) {
    window.clearInterval(bgMusicTimer);
    bgMusicTimer = null;
  }
  if (bgRestoreTimeout !== null) {
    window.clearTimeout(bgRestoreTimeout);
    bgRestoreTimeout = null;
  }
  if (bgMasterGain && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      bgMasterGain.gain.cancelScheduledValues(now);
      bgMasterGain.gain.setValueAtTime(Math.max(0.0001, bgMasterGain.gain.value), now);
      bgMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
    } catch {
      // noop
    }
  }
}

export function syncBackgroundMusic(options: { enabled: boolean; volume: number }) {
  if (typeof window === 'undefined') return;
  bgBaseVolume = Math.min(0.55, Math.max(0.05, options.volume ?? 0.22));

  if (!options.enabled) {
    stopBackgroundMusic();
    return;
  }

  bgMusicEnabled = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (!bgMasterGain) {
    bgMasterGain = ctx.createGain();
    bgMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    bgMasterGain.connect(ctx.destination);
  }

  applyBgDuckingGain(isCurrentlySpeaking);

  if (bgMusicTimer === null) {
    bgMusicTimer = window.setInterval(() => {
      if (!bgMusicEnabled || !audioCtx || audioCtx.state !== 'running') return;
      const mel = BG_MELODY_NOTES[bgStepIdx % BG_MELODY_NOTES.length];
      const bass = BG_BASS_NOTES[bgStepIdx % BG_BASS_NOTES.length];
      if (mel) playBgNote(mel, 0.72, 0.65, 'sine');
      if (bass) playBgNote(bass, 1.3, 0.35, 'triangle');
      bgStepIdx = (bgStepIdx + 1) % BG_MELODY_NOTES.length;
    }, 520);
  }
}

/* ============================================================================
   SINGLE-CHANNEL FEMALE PRESCHOOL TEACHER VOICE CONTROLLER (SON CA VOICE)
   Guarantees ZERO overlapping voice lines & STRICT female-only voice selection
   ============================================================================ */

let speechSessionId = 0;
let activeAbortController: AbortController | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let isCurrentlySpeaking = false;
let ttsUnavailableUntil = 0;

let currentVoiceStatus: VoiceStatus = {
  mode: 'gemini-ai',
  voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
  detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (AI giọng đọc trực tuyến)',
};

const speakingListeners = new Set<(speaking: boolean) => void>();
const voiceStatusListeners = new Set<(status: VoiceStatus) => void>();
const clientTtsUrlCache = new Map<string, string>();
const CLIENT_TTS_CACHE_MAX = 220;

// Preload browser speech voices for strict female fallback
let cachedVoices: SpeechSynthesisVoice[] = [];
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const refreshVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch {
      cachedVoices = [];
    }
  };
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

function updateVoiceStatus(next: VoiceStatus) {
  if (
    currentVoiceStatus.mode === next.mode &&
    currentVoiceStatus.detail === next.detail &&
    currentVoiceStatus.notice === next.notice
  ) {
    return;
  }
  currentVoiceStatus = next;
  voiceStatusListeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // noop
    }
  });
}

export function subscribeVoiceStatus(listener: (status: VoiceStatus) => void): () => void {
  voiceStatusListeners.add(listener);
  listener(currentVoiceStatus);
  return () => {
    voiceStatusListeners.delete(listener);
  };
}

export function getVoiceStatus(): VoiceStatus {
  return currentVoiceStatus;
}

function notifySpeaking(speaking: boolean) {
  if (isCurrentlySpeaking === speaking) return;
  isCurrentlySpeaking = speaking;

  // Auto-duck background music smoothly while the teacher voice speaks
  if (bgRestoreTimeout !== null) {
    window.clearTimeout(bgRestoreTimeout);
    bgRestoreTimeout = null;
  }
  if (speaking) {
    applyBgDuckingGain(true);
  } else {
    bgRestoreTimeout = window.setTimeout(() => {
      bgRestoreTimeout = null;
      applyBgDuckingGain(false);
    }, 280);
  }

  speakingListeners.forEach((fn) => {
    try {
      fn(speaking);
    } catch {
      // noop
    }
  });
}

export function subscribeSpeechState(listener: (speaking: boolean) => void): () => void {
  speakingListeners.add(listener);
  listener(isCurrentlySpeaking);
  return () => {
    speakingListeners.delete(listener);
  };
}

export function isSpeakingNow(): boolean {
  return isCurrentlySpeaking;
}

const VI_NUMBER_WORDS: Record<string, string> = {
  '0': 'Không',
  '1': 'Một',
  '2': 'Hai',
  '3': 'Ba',
  '4': 'Bốn',
  '5': 'Năm',
  '6': 'Sáu',
  '7': 'Bảy',
  '8': 'Tám',
  '9': 'Chín',
  '10': 'Mười',
};

// Normalize NFC & clean emojis/symbols so Vietnamese speech sounds natural and crystal-clear
export function sanitizeSpeechText(raw: string, lang: 'vi-VN' | 'en-US' = 'vi-VN'): string {
  const trimmed = raw.normalize('NFC').trim();
  if (!trimmed) return '';

  if (lang === 'vi-VN' && VI_NUMBER_WORDS[trimmed]) {
    return VI_NUMBER_WORDS[trimmed];
  }

  return trimmed
    .replace(/[\p{Extended_Pictographic}\uFE0E\uFE0F\u200D]/gu, ' ')
    .replace(/[“”"«»•★☆✨✓✔→←↑↓]/g, ' ')
    .replace(/\s*[–—·|/]\s*/g, ', ')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeaking() {
  speechSessionId += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // noop
    }
    activeAbortController = null;
  }

  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl.removeAttribute('src');
    } catch {
      // noop
    }
    activeAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // noop
    }
  }

  notifySpeaking(false);
}

// Strict male voice blocklist — NEVER allowed for preschool child guidance
const MALE_VOICE_KEYWORDS = [
  'namminh',
  'microsoft an',
  ' an ',
  '(an)',
  'nam ',
  ' minh',
  'male',
  'david',
  'mark',
  'daniel',
  'george',
  'guy',
  'christopher',
  'ryan',
  'eric',
  'alex',
  'fred',
  'tom',
  'james',
  'richard',
  'paul',
  'peter',
  'reed',
  'ralph',
  'albert',
  'junior',
  'bruce',
  'aaron',
  'arthur',
  'oliver',
];

function isExplicitlyMaleVoice(voiceName: string): boolean {
  const padded = ` ${voiceName.toLowerCase()} `;
  return MALE_VOICE_KEYWORDS.some((kw) => padded.includes(kw));
}

// Strictly select ONLY verified female voices — NEVER return a male voice or blind matching[0]
function selectFemaleBrowserVoice(lang: 'vi-VN' | 'en-US'): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  const prefix = lang.slice(0, 2).toLowerCase();
  const matching = voices.filter(
    (v) => v.lang.toLowerCase().startsWith(prefix) && !isExplicitlyMaleVoice(v.name)
  );
  if (matching.length === 0) return undefined;

  const scoreFemaleVoice = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (lang === 'vi-VN') {
      if (name.includes('hoaimy') || name.includes('hoài my')) score += 120;
      if (name.includes('linh')) score += 110;
      if (name.includes('ngoc') || name.includes('ngọc')) score += 100;
      if (name.includes('thao') || name.includes('thảo') || name.includes('mai') || name.includes('lan'))
        score += 95;
      if (name.includes('my')) score += 85;
      if (name.includes('female') || name.includes('nữ')) score += 90;
      // Google Tiếng Việt on Chrome/Android is verified female
      if (name.includes('google') && (name.includes('viet') || name.includes('tiếng việt'))) score += 90;
      if (score > 0 && (name.includes('natural') || name.includes('neural'))) score += 35;
      if (score > 0 && v.lang.toLowerCase() === 'vi-vn') score += 15;
    } else {
      if (name.includes('samantha') || name.includes('aria') || name.includes('jenny') || name.includes('ava'))
        score += 110;
      if (
        name.includes('zira') ||
        name.includes('victoria') ||
        name.includes('karen') ||
        name.includes('moira') ||
        name.includes('tessa') ||
        name.includes('fiona') ||
        name.includes('susan') ||
        name.includes('serena') ||
        name.includes('kate')
      )
        score += 95;
      if (name.includes('female')) score += 90;
      if (name.includes('google us english') || name.includes('google uk english female')) score += 85;
      if (score > 0 && (name.includes('natural') || name.includes('neural'))) score += 30;
      if (score > 0 && v.lang.toLowerCase() === 'en-us') score += 15;
    }
    return score;
  };

  const verifiedFemales = matching
    .map((voice) => ({ voice, score: scoreFemaleVoice(voice) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return verifiedFemales[0]?.voice;
}

export function hasVietnameseVoiceSupport(): boolean {
  if (typeof window === 'undefined') return false;
  if (selectFemaleBrowserVoice('vi-VN')) return true;
  return Date.now() >= ttsUnavailableUntil;
}

function speakWithFemaleBrowserFallback(
  cleanedText: string,
  sessionId: number,
  options: {
    rate: number;
    volume: number;
    lang: 'vi-VN' | 'en-US';
    tone: SpeechTone;
    onEnd?: () => void;
  }
) {
  if (sessionId !== speechSessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    updateVoiceStatus({
      mode: 'visual-only',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Chế độ hỗ trợ hình ảnh dịu nhẹ',
      notice:
        'Thiết bị hiện chưa kết nối giọng nữ trực tuyến và chưa cài giọng nữ tiếng Việt trên máy. Bé vẫn có thể học vui vẻ qua hình ảnh và chữ hướng dẫn.',
    });
    notifySpeaking(false);
    options.onEnd?.();
    return;
  }

  const femaleVoice = selectFemaleBrowserVoice(options.lang);
  if (!femaleVoice) {
    // STRICT RULE: Never fall back to a male voice! Gently continue with visual guidance.
    updateVoiceStatus({
      mode: 'visual-only',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Chưa có giọng nữ trên thiết bị (đang giữ chế độ chữ & hình ảnh)',
      notice:
        'Ứng dụng luôn ưu tiên giọng nữ cô giáo dịu dàng và không chuyển sang giọng nam. Cô/ba mẹ hãy kiểm tra kết nối mạng để nghe SON CA VOICE trực tuyến nhé.',
    });
    notifySpeaking(false);
    options.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.voice = femaleVoice;
    utterance.lang = options.lang;
    const baseRate = options.tone === 'literacy' ? Math.min(options.rate, 0.85) : options.rate;
    utterance.rate = Math.min(1.04, Math.max(0.78, baseRate));
    utterance.pitch = 1.04;
    utterance.volume = Math.min(1, Math.max(0.2, options.volume));

    updateVoiceStatus({
      mode: 'browser-female',
      voiceLabel: 'SON CA VOICE – Giọng nữ thiết bị',
      detail: `Đang dùng giọng nữ dự phòng: ${femaleVoice.name}`,
    });

    utterance.onstart = () => {
      if (sessionId === speechSessionId) notifySpeaking(true);
    };
    utterance.onend = () => {
      if (sessionId === speechSessionId) {
        notifySpeaking(false);
        options.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (sessionId === speechSessionId) {
        notifySpeaking(false);
        options.onEnd?.();
      }
    };

    notifySpeaking(true);
    window.speechSynthesis.speak(utterance);
  } catch {
    notifySpeaking(false);
    options.onEnd?.();
  }
}

function playManagedAudioUrl(
  url: string,
  sessionId: number,
  playbackRate: number,
  volume: number,
  onEnd?: () => void,
  onErrorFallback?: () => void
) {
  if (sessionId !== speechSessionId) return;
  try {
    const audio = new Audio(url);
    activeAudioEl = audio;
    audio.volume = Math.min(1, Math.max(0.2, volume));
    const clampedRate = Math.min(1.12, Math.max(0.82, playbackRate));
    audio.playbackRate = clampedRate;
    if ('preservesPitch' in audio) {
      (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }

    audio.onended = () => {
      if (sessionId === speechSessionId) {
        activeAudioEl = null;
        notifySpeaking(false);
        onEnd?.();
      }
    };

    audio.onerror = () => {
      if (sessionId === speechSessionId) {
        activeAudioEl = null;
        if (onErrorFallback) {
          onErrorFallback();
        } else {
          notifySpeaking(false);
          onEnd?.();
        }
      }
    };

    notifySpeaking(true);
    audio.play().catch(() => {
      if (sessionId !== speechSessionId) return;
      activeAudioEl = null;
      if (onErrorFallback) {
        onErrorFallback();
      } else {
        notifySpeaking(false);
      }
    });
  } catch {
    if (sessionId === speechSessionId && onErrorFallback) {
      onErrorFallback();
    }
  }
}

function cacheClientAudioUrl(key: string, url: string) {
  if (clientTtsUrlCache.size >= CLIENT_TTS_CACHE_MAX) {
    const oldestKey = clientTtsUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientTtsUrlCache.get(oldestKey);
      clientTtsUrlCache.delete(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
    }
  }
  clientTtsUrlCache.set(key, url);
}

export function speakText(
  text: string,
  options?: {
    enabled?: boolean;
    rate?: number;
    volume?: number;
    lang?: 'vi-VN' | 'en-US';
    tone?: SpeechTone;
    customAudioDataUrl?: string;
    onEnd?: () => void;
  }
) {
  const enabled = options?.enabled ?? true;
  if (!enabled) {
    stopSpeaking();
    return;
  }

  const targetLang: 'vi-VN' | 'en-US' = options?.lang ?? 'vi-VN';
  const targetTone: SpeechTone = options?.tone ?? 'instruction';
  const rate = options?.rate ?? 0.9;
  const volume = options?.volume ?? 0.8;
  const cleaned = sanitizeSpeechText(text, targetLang);

  // Stop any currently playing or pending line so two voices NEVER overlap
  stopSpeaking();
  if (!cleaned && !options?.customAudioDataUrl) return;

  const mySession = speechSessionId;

  // 1. Teacher's real uploaded/recorded voice takes top priority when explicitly provided
  if (options?.customAudioDataUrl) {
    playManagedAudioUrl(
      options.customAudioDataUrl,
      mySession,
      1.0,
      volume,
      options.onEnd,
      () =>
        speakWithFemaleBrowserFallback(cleaned, mySession, {
          rate,
          volume,
          lang: targetLang,
          tone: targetTone,
          onEnd: options.onEnd,
        })
    );
    return;
  }

  // Natural playback speed mapping for Gemini studio female voice (0.82 = chậm hơn, 0.90 = dịu dàng vừa phải, 0.98 = nhanh nhẹ)
  const baseStudioRate = rate <= 0.84 ? 0.9 : rate >= 0.96 ? 1.04 : 0.96;
  const studioPlaybackRate =
    targetTone === 'literacy' ? Math.min(baseStudioRate, 0.9) : baseStudioRate;
  const cacheKey = `v2|${targetLang}|${targetTone}|${cleaned}`;

  // 2. Instant playback from client-side studio audio cache
  const cachedUrl = clientTtsUrlCache.get(cacheKey);
  if (cachedUrl) {
    updateVoiceStatus({
      mode: 'gemini-ai',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (AI giọng đọc trực tuyến)',
    });
    playManagedAudioUrl(cachedUrl, mySession, studioPlaybackRate, volume, options?.onEnd, () =>
      speakWithFemaleBrowserFallback(cleaned, mySession, {
        rate,
        volume,
        lang: targetLang,
        tone: targetTone,
        onEnd: options?.onEnd,
      })
    );
    return;
  }

  // 3. Temporary cooldown if server TTS is offline/unconfigured -> strict female browser fallback
  if (Date.now() < ttsUnavailableUntil) {
    speakWithFemaleBrowserFallback(cleaned, mySession, {
      rate,
      volume,
      lang: targetLang,
      tone: targetTone,
      onEnd: options?.onEnd,
    });
    return;
  }

  // 4. Request SON CA VOICE female preschool teacher audio from server-side /api/tts
  const controller = new AbortController();
  activeAbortController = controller;
  const timeoutId = window.setTimeout(() => controller.abort(), 7500);

  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: cleaned,
      lang: targetLang,
      tone: targetTone,
    }),
    signal: controller.signal,
  })
    .then(async (res) => {
      window.clearTimeout(timeoutId);
      if (mySession !== speechSessionId) return;

      if (!res.ok) {
        if (res.status === 503) {
          ttsUnavailableUntil = Date.now() + 90_000;
        }
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (mySession !== speechSessionId) return;
      if (!blob || blob.size < 100) {
        throw new Error('Empty audio blob');
      }

      updateVoiceStatus({
        mode: 'gemini-ai',
        voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
        detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (AI giọng đọc trực tuyến)',
      });

      const objectUrl = URL.createObjectURL(blob);
      cacheClientAudioUrl(cacheKey, objectUrl);
      playManagedAudioUrl(objectUrl, mySession, studioPlaybackRate, volume, options?.onEnd, () =>
        speakWithFemaleBrowserFallback(cleaned, mySession, {
          rate,
          volume,
          lang: targetLang,
          tone: targetTone,
          onEnd: options?.onEnd,
        })
      );
    })
    .catch(() => {
      window.clearTimeout(timeoutId);
      if (mySession !== speechSessionId) return;
      speakWithFemaleBrowserFallback(cleaned, mySession, {
        rate,
        volume,
        lang: targetLang,
        tone: targetTone,
        onEnd: options?.onEnd,
      });
    });
}

// ============================================================================
// PEDAGOGICAL PRESCHOOL VOICE PHRASES (7 POSITIVE SITUATIONS — ZERO PRESSURE)
// ============================================================================

export const SONCA_GREETING_SPEECH =
  'Chào mừng bé đến với thế giới học tập Sơn Ca. Hôm nay mình cùng khám phá thật nhiều điều thú vị nhé!';

export const SONCA_RELAX_SPEECH =
  'Bé đã học rất chăm chỉ rồi. Mình cùng nghỉ mắt một chút, uống một ngụm nước rồi chơi tiếp nhé!';

export const SONCA_STEM_INTRO_PHRASES = [
  'Ôi, điều gì sẽ xảy ra khi mình thử nghiệm nhỉ? Bé hãy cùng quan sát thật kỹ nhé!',
  'Thật thú vị! Bé thử đoán xem chuyện gì sẽ xảy ra tiếp theo nào!',
];

// Gentle, warm, non-punitive retry phrases (used when child explores another option)
export const SUPPORT_PHRASES = [
  'Không sao đâu bé ơi, mình cùng thử lại một lần nữa nhé!',
  'Bé thử quan sát kỹ thêm một chút nhé!',
  'Gần đúng rồi, bé thử chọn lại xem nào!',
  'Chúng mình cùng khám phá lại thật vui nhé!',
];

// Alias kept for seamless compatibility with all existing activity components
export const ENCOURAGEMENT_PHRASES = SUPPORT_PHRASES;

// Warm, joyful celebration phrases on completion
export const CELEBRATION_PHRASES = [
  'Tuyệt vời quá! Bé làm đúng rồi!',
  'Bé giỏi lắm, mình cùng khám phá tiếp nhé!',
  'Hoan hô bé đã hoàn thành hoạt động này!',
  'Cảm ơn bé đã cố gắng thật nhiều nhé!',
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
