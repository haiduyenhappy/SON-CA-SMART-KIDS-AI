// Gentle Web Audio API sound effects & crystal-clear single-channel Vietnamese/English narrator
// Never sudden, harsh, or overlapping — crafted specifically for preschool children ages 3–6

export type SpeechTone =
  | 'greeting'
  | 'instruction'
  | 'question'
  | 'hint'
  | 'encouragement'
  | 'story';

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
  volume = 0.11,
  enabled = true,
  endFreq?: number
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const safeVol = Math.min(volume, 0.14);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.85);
    }

    // Soft attack & gentle decay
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
  playGentleTone(523.25, 0.11, 'sine', 0.095, true, 587.33); // Soft C5 -> D5 droplet
}

// 2. Soft bubble lift when picking/dragging an item
export function playDragPickSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(440, 0.12, 'sine', 0.085, true, 587.33);
}

// 3. Warm wooden tuck-in when dropping/placing an item in the right basket
export function playDropPlaceSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(523.25, 0.14, 'triangle', 0.1, true);
  setTimeout(() => playGentleTone(659.25, 0.18, 'sine', 0.1, true), 85);
}

// 4. Sparkling two-note harp chime when matching a pair or assembling a puzzle piece
export function playPairMatchSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.1, true), idx * 75);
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
  playGentleTone(freq, 0.22, 'triangle', 0.11, true);
}

// 6. Rainbow ascending shimmer when completing a pattern or sequence
export function playPatternCompleteSound(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.1, true), idx * 70);
  });
}

// 7. Cute soft friendly robot step beep-boop
export function playRobotStepSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(392.0, 0.09, 'triangle', 0.08, true, 523.25);
}

// 8. Star twinkle when robot picks up a collectible on the grid
export function playRobotCollectSound(enabled = true) {
  if (!enabled) return;
  playGentleTone(659.25, 0.15, 'sine', 0.1, true);
  setTimeout(() => playGentleTone(880.0, 0.18, 'sine', 0.1, true), 90);
}

// 9. Tailored gentle STEM experiment sound (water splash, color swirl, plant sprout, breeze)
export function playExperimentActionSound(
  kind: 'water' | 'mix' | 'grow' | 'wind' | 'sparkle',
  enabled = true
) {
  if (!enabled) return;
  if (kind === 'water') {
    // Gentle bubbly water plop
    playGentleTone(560, 0.12, 'sine', 0.095, true, 340);
    setTimeout(() => playGentleTone(420, 0.16, 'sine', 0.085, true, 680), 95);
  } else if (kind === 'grow') {
    // Soft sprouting chime
    [440, 554.37, 659.25].forEach((n, idx) => {
      setTimeout(() => playGentleTone(n, 0.22, 'sine', 0.095, true), idx * 95);
    });
  } else if (kind === 'wind') {
    playGentleTone(493.88, 0.28, 'sine', 0.08, true, 587.33);
  } else {
    // Magical color mix / sparkle
    [523.25, 659.25, 783.99].forEach((n, idx) => {
      setTimeout(() => playGentleTone(n, 0.22, 'triangle', 0.095, true), idx * 80);
    });
  }
}

// 10. Warm, non-punitive gentle nudge when trying again
export function playGentleTryAgain(enabled = true) {
  if (!enabled) return;
  playGentleTone(349.23, 0.17, 'sine', 0.075, true);
  setTimeout(() => playGentleTone(329.63, 0.2, 'sine', 0.07, true), 125);
}

// 11. Warm 3-note chime for a right choice
export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.22, 'triangle', 0.105, true), idx * 90);
  });
}

// 12. Single joyful soft celebration melody (triggered ONCE on activity completion)
export function playCelebrationMelody(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => playGentleTone(n, 0.28, 'triangle', 0.11, true), idx * 105);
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
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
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
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    } else if (instrument === 'flute') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    } else if (instrument === 'piano') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.015);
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
   SINGLE-CHANNEL CRYSTAL-CLEAR PRESCHOOL VOICE CONTROLLER
   Guarantees ZERO overlapping voice lines & automatic cleanup on mute/navigate
   ============================================================================ */

let speechSessionId = 0;
let activeAbortController: AbortController | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let isCurrentlySpeaking = false;
let ttsUnavailableUntil = 0;

const speakingListeners = new Set<(speaking: boolean) => void>();
const clientTtsUrlCache = new Map<string, string>();
const CLIENT_TTS_CACHE_MAX = 150;

// Preload browser speech voices for fallback so getVoices() is warm immediately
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

function notifySpeaking(speaking: boolean) {
  if (isCurrentlySpeaking === speaking) return;
  isCurrentlySpeaking = speaking;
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

// Clean emojis, decorative symbols, and awkward punctuation so Vietnamese speech sounds natural & crystal-clear
export function sanitizeSpeechText(raw: string, lang: 'vi-VN' | 'en-US' = 'vi-VN'): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (lang === 'vi-VN' && VI_NUMBER_WORDS[trimmed]) {
    return VI_NUMBER_WORDS[trimmed];
  }

  return trimmed
    // Remove emojis, pictographs, variation selectors, and joiners
    .replace(/[\p{Extended_Pictographic}\uFE0E\uFE0F\u200D]/gu, ' ')
    // Strip decorative quotes and brackets
    .replace(/[“”"«»•★☆✨✓✔→←↑↓]/g, ' ')
    // Turn separators into gentle natural pauses
    .replace(/\s*[–—·|/]\s*/g, ', ')
    // Collapse repeated punctuation & whitespace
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

export function hasVietnameseVoiceSupport(): boolean {
  if (typeof window === 'undefined') return false;
  if ('speechSynthesis' in window) {
    const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
    if (voices.some((v) => v.lang.toLowerCase().startsWith('vi'))) return true;
  }
  return true; // Server-side Gemini Vietnamese TTS provides clear Vietnamese voice support
}

function selectBestBrowserVoice(lang: 'vi-VN' | 'en-US'): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  const prefix = lang.slice(0, 2).toLowerCase();
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return undefined;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (lang === 'vi-VN') {
      if (name.includes('hoaimy') || name.includes('hoài my')) score += 100;
      if (name.includes('linh')) score += 90;
      if (name.includes('natural') || name.includes('neural')) score += 80;
      if (name.includes('google') && (name.includes('viet') || name.includes('tiếng việt'))) score += 75;
      if (name.includes('microsoft') && name.includes('an')) score += 60;
      if (v.lang.toLowerCase() === 'vi-vn') score += 20;
    } else {
      if (name.includes('samantha') || name.includes('aria') || name.includes('jenny')) score += 85;
      if (name.includes('natural') || name.includes('neural')) score += 80;
      if (name.includes('google us english')) score += 75;
      if (v.lang.toLowerCase() === 'en-us') score += 20;
    }
    if (!v.localService) score += 10;
    return score;
  };

  return [...matching].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

function speakWithBrowserFallback(
  cleanedText: string,
  sessionId: number,
  options: {
    rate: number;
    lang: 'vi-VN' | 'en-US';
    onEnd?: () => void;
  }
) {
  if (sessionId !== speechSessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notifySpeaking(false);
    options.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = options.lang;
    // Slightly slower & undistorted pitch=1.0 ensures maximum clarity on browser voices
    utterance.rate = Math.min(1.08, Math.max(0.75, options.rate));
    utterance.pitch = 1.0;
    utterance.volume = 0.95;

    const matchedVoice = selectBestBrowserVoice(options.lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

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
  onEnd?: () => void,
  onErrorFallback?: () => void
) {
  if (sessionId !== speechSessionId) return;
  try {
    const audio = new Audio(url);
    activeAudioEl = audio;
    audio.volume = 0.95;
    // Keep pitch natural while honoring child's preferred speech speed
    const clampedRate = Math.min(1.14, Math.max(0.82, playbackRate));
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
  const rate = options?.rate ?? 0.92;
  const cleaned = sanitizeSpeechText(text, targetLang);

  // Stop any currently playing or pending line so two voices NEVER overlap
  stopSpeaking();
  if (!cleaned && !options?.customAudioDataUrl) return;

  const mySession = speechSessionId;

  // 1. Teacher's custom recorded voice takes top priority
  if (options?.customAudioDataUrl) {
    playManagedAudioUrl(
      options.customAudioDataUrl,
      mySession,
      1.0,
      options.onEnd,
      () =>
        speakWithBrowserFallback(cleaned, mySession, {
          rate,
          lang: targetLang,
          onEnd: options.onEnd,
        })
    );
    return;
  }

  // Map user speechRate (0.76 = Chậm dịu, 0.92 = Vừa phải, 1.06 = Nhanh nhẹ)
  // onto natural playbackRate around 1.0 for studio Gemini TTS (which is already slow & crystal clear)
  const studioPlaybackRate = rate <= 0.8 ? 0.9 : rate >= 1.02 ? 1.08 : 0.98;
  const cacheKey = `${targetLang}|${targetTone}|${cleaned}`;

  // 2. Instant playback from client-side studio audio cache
  const cachedUrl = clientTtsUrlCache.get(cacheKey);
  if (cachedUrl) {
    playManagedAudioUrl(cachedUrl, mySession, studioPlaybackRate, options?.onEnd, () =>
      speakWithBrowserFallback(cleaned, mySession, {
        rate,
        lang: targetLang,
        onEnd: options?.onEnd,
      })
    );
    return;
  }

  // 3. If server TTS is in temporary cooldown (e.g., offline or key unconfigured), use upgraded browser voice immediately
  if (Date.now() < ttsUnavailableUntil) {
    speakWithBrowserFallback(cleaned, mySession, {
      rate,
      lang: targetLang,
      onEnd: options?.onEnd,
    });
    return;
  }

  // 4. Request crystal-clear preschool Vietnamese/English studio voice from /api/tts
  const controller = new AbortController();
  activeAbortController = controller;
  const timeoutId = window.setTimeout(() => controller.abort(), 6500);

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
          // Key not configured on server — avoid repeated 503 calls for 2 minutes
          ttsUnavailableUntil = Date.now() + 120_000;
        }
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (mySession !== speechSessionId) return;
      if (!blob || blob.size < 100) {
        throw new Error('Empty audio blob');
      }

      const objectUrl = URL.createObjectURL(blob);
      cacheClientAudioUrl(cacheKey, objectUrl);
      playManagedAudioUrl(objectUrl, mySession, studioPlaybackRate, options?.onEnd, () =>
        speakWithBrowserFallback(cleaned, mySession, {
          rate,
          lang: targetLang,
          onEnd: options?.onEnd,
        })
      );
    })
    .catch(() => {
      window.clearTimeout(timeoutId);
      if (mySession !== speechSessionId) return;
      // Seamless fallback to best available browser Vietnamese voice
      speakWithBrowserFallback(cleaned, mySession, {
        rate,
        lang: targetLang,
        onEnd: options?.onEnd,
      });
    });
}

export const ENCOURAGEMENT_PHRASES = [
  'Bé hãy quan sát thêm một chút nhé!',
  'Cô Nhung và Sơn Ca tin bé sẽ tìm được câu trả lời đấy!',
  'Bé thử một cách khác xem nào!',
  'Chúng mình cùng khám phá lại thật vui nhé!',
];

export const CELEBRATION_PHRASES = [
  'Tuyệt vời quá! Bé đã tìm ra rồi!',
  'Hoan hô bé! Bé đã khám phá thêm một điều thật thú vị!',
  'Bé thật chăm chỉ và đang tiến bộ từng ngày!',
  'Cảm ơn bé đã cố gắng thật nhiều nhé!',
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
