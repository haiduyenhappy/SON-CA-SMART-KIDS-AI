// SON CA VOICE 2.0 – LỜI CÔ DỊU DÀNG
// Unified female preschool teacher voice engine, persistent IndexedDB audio cache,
// per-speaker interactive state tracking, gentle auto-ducking background music,
// and soft Web Audio API interaction effects crafted for children ages 3–6.
//
// Strict guarantees:
// 1. PRESERVES the existing gentle female Vietnamese AI voice (Kore / gemini-3.8-flash-lite-tts).
// 2. NEVER uses a male voice (strict female-only fallback filter).
// 3. NEVER overlaps two voice lines (single-channel session cancellation).
// 4. NEVER leaves a speaker button silent without clear visual feedback.
// 5. Auto-ducks background music softly while the teacher voice speaks.

import {
  clearVoiceCache,
  getCachedVoiceBlob,
  getVoiceCacheStats,
  hasCachedVoiceBlob,
  isValidAudioBlob,
  makeVoiceCacheKey,
  putCachedVoiceBlob,
  type VoiceCacheStats,
} from './voiceCache';

export type { VoiceCacheStats };
export { clearVoiceCache, getVoiceCacheStats, makeVoiceCacheKey };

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

export type VoicePhase = 'idle' | 'preparing' | 'speaking' | 'paused' | 'error';

export interface VoicePlaybackState {
  activeSourceId: string | null;
  phase: VoicePhase;
  message?: string;
  canRetry?: boolean;
  lastText?: string;
  lastLang?: 'vi-VN' | 'en-US';
  lastTone?: SpeechTone;
}

export interface VoiceDiagnosticEntry {
  timestamp: number;
  sourceId: string;
  stage: string;
  detail: string;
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
    880.0,  // 5: A5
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
   SON CA VOICE 2.0 — SINGLE-CHANNEL FEMALE PRESCHOOL TEACHER VOICE CONTROLLER
   - Preserves existing female AI teacher voice (Kore / gemini-3.8-flash-lite-tts)
   - Persistent IndexedDB cache + in-memory ObjectURL cache
   - Bounded retry on transient network blips (max 2 attempts, never loops on 429/503)
   - Real-time speaker state tracking (ready / preparing / speaking / paused / retry)
   - Strict anti-overlap + pause/resume + developer-only diagnostic buffer
   ============================================================================ */

let speechSessionId = 0;
let activeAbortController: AbortController | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeVoiceGain: GainNode | null = null;
let isCurrentlySpeaking = false;
let isUsingBrowserSpeech = false;
let ttsUnavailableUntil = 0;
let transientNoticeTimer: number | null = null;
let activePreparingKey: string | null = null;

// Remember last requested voice line so "Nghe cô nói lại" always works reliably
let lastSpokenLine: {
  text: string;
  lang: 'vi-VN' | 'en-US';
  tone: SpeechTone;
  customAudioDataUrl?: string;
} | null = null;

// Synchronously unlock Web Audio on user tap so async /api/tts WAV audio can ALWAYS play
// even if Safari/Chrome expires HTMLAudioElement gesture activation during network fetch.
function unlockAudioOnUserGesture() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

let currentVoiceStatus: VoiceStatus = {
  mode: 'gemini-ai',
  voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
  detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (Gemini AI TTS trực tuyến)',
};

let currentPlaybackState: VoicePlaybackState = {
  activeSourceId: null,
  phase: 'idle',
};

const speakingListeners = new Set<(speaking: boolean) => void>();
const voiceStatusListeners = new Set<(status: VoiceStatus) => void>();
const playbackStateListeners = new Set<(state: VoicePlaybackState) => void>();

const clientTtsUrlCache = new Map<string, string>();
const clientFallbackUrlCache = new Map<string, string>();
const CLIENT_TTS_CACHE_MAX = 260;

// In-memory developer-only diagnostic log (never shown to children)
const voiceDiagnostics: VoiceDiagnosticEntry[] = [];
const MAX_DIAGNOSTICS = 40;

function recordVoiceDiagnostic(sourceId: string, stage: string, detail: string) {
  voiceDiagnostics.push({
    timestamp: Date.now(),
    sourceId,
    stage,
    detail,
  });
  if (voiceDiagnostics.length > MAX_DIAGNOSTICS) {
    voiceDiagnostics.shift();
  }
}

export function getVoiceDiagnostics(): VoiceDiagnosticEntry[] {
  return [...voiceDiagnostics];
}

// Preload browser speech voices for strict female-only fallback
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

function updatePlaybackState(next: VoicePlaybackState, autoClearMs?: number) {
  if (transientNoticeTimer !== null) {
    window.clearTimeout(transientNoticeTimer);
    transientNoticeTimer = null;
  }
  currentPlaybackState = next;
  playbackStateListeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // noop
    }
  });
  if (autoClearMs && autoClearMs > 0) {
    const snapshot = next;
    transientNoticeTimer = window.setTimeout(() => {
      transientNoticeTimer = null;
      if (currentPlaybackState === snapshot) {
        updatePlaybackState({ activeSourceId: null, phase: 'idle' });
      }
    }, autoClearMs);
  }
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

export function subscribeVoicePlayback(listener: (state: VoicePlaybackState) => void): () => void {
  playbackStateListeners.add(listener);
  listener(currentPlaybackState);
  return () => {
    playbackStateListeners.delete(listener);
  };
}

export function getVoicePlaybackState(): VoicePlaybackState {
  return currentPlaybackState;
}

function notifySpeaking(speaking: boolean) {
  if (isCurrentlySpeaking === speaking) return;
  isCurrentlySpeaking = speaking;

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
  if (typeof raw !== 'string') return '';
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

export function pauseSpeaking(): boolean {
  if (activeAudioEl && !activeAudioEl.paused) {
    try {
      activeAudioEl.pause();
      notifySpeaking(false);
      updatePlaybackState({
        ...currentPlaybackState,
        phase: 'paused',
        message: 'Đã tạm dừng lời cô',
      });
      return true;
    } catch {
      return false;
    }
  }
  if (isUsingBrowserSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.pause();
      notifySpeaking(false);
      updatePlaybackState({
        ...currentPlaybackState,
        phase: 'paused',
        message: 'Đã tạm dừng lời cô',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function resumeSpeaking(): boolean {
  if (activeAudioEl && activeAudioEl.paused) {
    try {
      activeAudioEl.play().catch(() => {});
      notifySpeaking(true);
      updatePlaybackState({
        ...currentPlaybackState,
        phase: 'speaking',
        message: undefined,
      });
      return true;
    } catch {
      return false;
    }
  }
  if (isUsingBrowserSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
      notifySpeaking(true);
      updatePlaybackState({
        ...currentPlaybackState,
        phase: 'speaking',
        message: undefined,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function togglePauseSpeaking(): boolean {
  if (currentPlaybackState.phase === 'paused') {
    return resumeSpeaking();
  }
  if (currentPlaybackState.phase === 'speaking') {
    return pauseSpeaking();
  }
  return false;
}

export function stopSpeaking() {
  speechSessionId += 1;
  activePreparingKey = null;
  isUsingBrowserSpeech = false;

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
      activeAudioEl.onplaying = null;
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

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // noop
    }
    activeBufferSource = null;
  }

  if (activeVoiceGain) {
    try {
      activeVoiceGain.disconnect();
    } catch {
      // noop
    }
    activeVoiceGain = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // noop
    }
  }

  notifySpeaking(false);
  updatePlaybackState({ activeSourceId: null, phase: 'idle' });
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
      if (name.includes('google') && (name.includes('viet') || name.includes('tiếng việt'))) score += 90;
      if (score === 0 && (name.includes('viet') || name.includes('tiếng việt'))) score += 50;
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
    sourceId: string;
    rate: number;
    volume: number;
    lang: 'vi-VN' | 'en-US';
    tone: SpeechTone;
    onEnd?: () => void;
  }
) {
  if (sessionId !== speechSessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    recordVoiceDiagnostic(options.sourceId, 'fallback', 'speechSynthesis unsupported');
    updateVoiceStatus({
      mode: 'visual-only',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Chế độ hỗ trợ hình ảnh dịu nhẹ',
      notice:
        'Thiết bị hiện chưa kết nối giọng nữ trực tuyến và chưa cài giọng nữ tiếng Việt trên máy. Bé vẫn có thể học vui vẻ qua hình ảnh và chữ hướng dẫn.',
    });
    notifySpeaking(false);
    updatePlaybackState(
      {
        activeSourceId: options.sourceId,
        phase: 'error',
        message: 'Bé thử nghe lại nhé!',
        canRetry: true,
        lastText: cleanedText,
        lastLang: options.lang,
        lastTone: options.tone,
      },
      6000
    );
    options.onEnd?.();
    return;
  }

  const femaleVoice = selectFemaleBrowserVoice(options.lang);
  if (!femaleVoice) {
    // STRICT RULE: Never fall back to a male voice! Gently prompt visual retry.
    recordVoiceDiagnostic(options.sourceId, 'fallback', 'no verified female browser voice');
    updateVoiceStatus({
      mode: 'visual-only',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Chưa có giọng nữ trên thiết bị (đang giữ chế độ chữ & hình ảnh)',
      notice:
        'Ứng dụng luôn ưu tiên giọng nữ cô giáo dịu dàng và không chuyển sang giọng nam. Cô/ba mẹ hãy kiểm tra kết nối mạng để nghe SON CA VOICE trực tuyến nhé.',
    });
    notifySpeaking(false);
    updatePlaybackState(
      {
        activeSourceId: options.sourceId,
        phase: 'error',
        message: 'Bé thử nghe lại nhé!',
        canRetry: true,
        lastText: cleanedText,
        lastLang: options.lang,
        lastTone: options.tone,
      },
      6000
    );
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

    isUsingBrowserSpeech = true;
    updateVoiceStatus({
      mode: 'browser-female',
      voiceLabel: 'SON CA VOICE – Giọng nữ thiết bị',
      detail: `Đang dùng giọng nữ dự phòng: ${femaleVoice.name}`,
    });

    utterance.onstart = () => {
      if (sessionId === speechSessionId) {
        notifySpeaking(true);
        updatePlaybackState({
          activeSourceId: options.sourceId,
          phase: 'speaking',
          lastText: cleanedText,
          lastLang: options.lang,
          lastTone: options.tone,
        });
      }
    };
    utterance.onend = () => {
      if (sessionId === speechSessionId) {
        isUsingBrowserSpeech = false;
        notifySpeaking(false);
        updatePlaybackState({ activeSourceId: null, phase: 'idle' });
        options.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (sessionId === speechSessionId) {
        isUsingBrowserSpeech = false;
        notifySpeaking(false);
        updatePlaybackState(
          {
            activeSourceId: options.sourceId,
            phase: 'error',
            message: 'Bé thử nghe lại nhé!',
            canRetry: true,
            lastText: cleanedText,
            lastLang: options.lang,
            lastTone: options.tone,
          },
          5500
        );
        options.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    isUsingBrowserSpeech = false;
    notifySpeaking(false);
    updatePlaybackState(
      {
        activeSourceId: options.sourceId,
        phase: 'error',
        message: 'Bé thử nghe lại nhé!',
        canRetry: true,
        lastText: cleanedText,
        lastLang: options.lang,
        lastTone: options.tone,
      },
      5500
    );
    options.onEnd?.();
  }
}

// Fallback playback via unlocked Web Audio API AudioContext when HTMLAudioElement.play()
// is blocked by async user-gesture expiration (common on Safari/iOS after a 2-4s fetch).
async function playViaUnlockedAudioContext(
  url: string,
  sessionId: number,
  options: {
    sourceId: string;
    playbackRate: number;
    volume: number;
    text: string;
    lang: 'vi-VN' | 'en-US';
    tone: SpeechTone;
    onEnd?: () => void;
  }
): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state !== 'running' || sessionId !== speechSessionId) return false;

    const resp = await fetch(url);
    const arrayBuf = await resp.arrayBuffer();
    if (sessionId !== speechSessionId) return false;

    const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
    if (sessionId !== speechSessionId) return false;

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = audioBuffer;
    source.playbackRate.value = Math.min(1.1, Math.max(0.85, options.playbackRate));
    gain.gain.value = Math.min(1, Math.max(0.2, options.volume));

    source.connect(gain);
    gain.connect(ctx.destination);

    activeBufferSource = source;
    activeVoiceGain = gain;

    source.onended = () => {
      if (sessionId === speechSessionId) {
        activeBufferSource = null;
        activeVoiceGain = null;
        notifySpeaking(false);
        updatePlaybackState({ activeSourceId: null, phase: 'idle' });
        options.onEnd?.();
      }
    };

    source.start(0);
    notifySpeaking(true);
    updatePlaybackState({
      activeSourceId: options.sourceId,
      phase: 'speaking',
      lastText: options.text,
      lastLang: options.lang,
      lastTone: options.tone,
    });
    return true;
  } catch (err) {
    recordVoiceDiagnostic(
      options.sourceId,
      'webaudio-fallback-error',
      err instanceof Error ? err.message : 'decode failed'
    );
    return false;
  }
}

function playManagedAudioUrl(
  url: string,
  sessionId: number,
  options: {
    sourceId: string;
    playbackRate: number;
    volume: number;
    text: string;
    lang: 'vi-VN' | 'en-US';
    tone: SpeechTone;
    onEnd?: () => void;
    onAutoplayBlocked?: () => void;
    onErrorFallback?: () => void;
  }
) {
  if (sessionId !== speechSessionId) return;
  try {
    const audio = new Audio(url);
    audio.preload = 'auto';
    activeAudioEl = audio;
    audio.volume = Math.min(1, Math.max(0.2, options.volume));
    const clampedRate = Math.min(1.12, Math.max(0.82, options.playbackRate));
    audio.playbackRate = clampedRate;
    if ('preservesPitch' in audio) {
      (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }

    let markedPlaying = false;
    const markActuallyPlaying = () => {
      if (markedPlaying || sessionId !== speechSessionId) return;
      markedPlaying = true;
      notifySpeaking(true);
      updatePlaybackState({
        activeSourceId: options.sourceId,
        phase: 'speaking',
        lastText: options.text,
        lastLang: options.lang,
        lastTone: options.tone,
      });
    };

    // ONLY show "speaking" state once the audio has ACTUALLY started playing
    audio.onplaying = markActuallyPlaying;

    audio.onended = () => {
      if (sessionId === speechSessionId) {
        activeAudioEl = null;
        notifySpeaking(false);
        updatePlaybackState({ activeSourceId: null, phase: 'idle' });
        options.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (sessionId === speechSessionId) {
        activeAudioEl = null;
        recordVoiceDiagnostic(options.sourceId, 'audio-element', 'decode or playback error');
        if (options.onErrorFallback) {
          options.onErrorFallback();
        } else {
          notifySpeaking(false);
          updatePlaybackState(
            {
              activeSourceId: options.sourceId,
              phase: 'error',
              message: 'Bé thử nghe lại nhé!',
              canRetry: true,
            },
            5500
          );
          options.onEnd?.();
        }
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          markActuallyPlaying();
        })
        .catch(async (err: unknown) => {
          if (sessionId !== speechSessionId) return;
          activeAudioEl = null;
          notifySpeaking(false);
          const errName = err instanceof Error ? err.name : '';
          recordVoiceDiagnostic(options.sourceId, 'play-rejected', errName || 'unknown');

          // Autoplay policy blocked HTMLAudioElement after async fetch -> try unlocked AudioContext!
          if (errName === 'NotAllowedError') {
            const recovered = await playViaUnlockedAudioContext(url, sessionId, options);
            if (recovered || sessionId !== speechSessionId) return;

            if (options.onAutoplayBlocked) {
              options.onAutoplayBlocked();
            } else {
              updatePlaybackState(
                {
                  activeSourceId: options.sourceId,
                  phase: 'error',
                  message: 'Bé thử nghe lại nhé!',
                  canRetry: true,
                  lastText: options.text,
                  lastLang: options.lang,
                  lastTone: options.tone,
                },
                7000
              );
            }
            return;
          }

          if (options.onErrorFallback) {
            options.onErrorFallback();
          } else {
            updatePlaybackState(
              {
                activeSourceId: options.sourceId,
                phase: 'error',
                message: 'Bé thử nghe lại nhé!',
                canRetry: true,
              },
              5500
            );
          }
        });
    } else {
      markActuallyPlaying();
    }
  } catch (err) {
    recordVoiceDiagnostic(
      options.sourceId,
      'audio-init-exception',
      err instanceof Error ? err.message : 'unknown'
    );
    if (sessionId === speechSessionId && options.onErrorFallback) {
      options.onErrorFallback();
    }
  }
}

function cacheClientAudioUrl(key: string, url: string) {
  const existing = clientTtsUrlCache.get(key);
  if (existing && existing !== url) {
    try {
      URL.revokeObjectURL(existing);
    } catch {
      // noop
    }
  }
  if (clientTtsUrlCache.size >= CLIENT_TTS_CACHE_MAX) {
    const oldestKey = clientTtsUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientTtsUrlCache.get(oldestKey);
      clientTtsUrlCache.delete(oldestKey);
      if (oldUrl) {
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {
          // noop
        }
      }
    }
  }
  clientTtsUrlCache.set(key, url);
}

function cacheFallbackAudioUrl(key: string, url: string) {
  const existing = clientFallbackUrlCache.get(key);
  if (existing && existing !== url) {
    try {
      URL.revokeObjectURL(existing);
    } catch {
      // noop
    }
  }
  if (clientFallbackUrlCache.size >= CLIENT_TTS_CACHE_MAX) {
    const oldestKey = clientFallbackUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientFallbackUrlCache.get(oldestKey);
      clientFallbackUrlCache.delete(oldestKey);
      if (oldUrl) {
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {
          // noop
        }
      }
    }
  }
  clientFallbackUrlCache.set(key, url);
}

interface TtsFetchResult {
  blob: Blob;
  tier: 'gemini-kore' | 'google-female-fallback';
}

// Fetch validated WAV/MP3 female audio from /api/tts with bounded retry (max 2 attempts for transient errors ONLY)
async function fetchTtsAudioWithRetry(
  cleanedText: string,
  lang: 'vi-VN' | 'en-US',
  tone: SpeechTone,
  externalSignal?: AbortSignal,
  sourceId = 'global'
): Promise<TtsFetchResult> {
  const maxAttempts = 2;
  let lastError: Error = new Error('TTS request failed');

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (externalSignal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const attemptController = new AbortController();
    const onExternalAbort = () => attemptController.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
    const timeoutId = window.setTimeout(() => attemptController.abort(), 16_000);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanedText,
          lang,
          tone,
        }),
        signal: attemptController.signal,
      });
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      if (!res.ok) {
        recordVoiceDiagnostic(sourceId, 'http-error', `HTTP ${res.status} (attempt ${attempt})`);
        // Never retry on permanent/quota errors; short cooldown only so manual retry always works
        if (res.status === 503) {
          ttsUnavailableUntil = Date.now() + 15_000;
          throw new Error(`TTS HTTP ${res.status}`);
        }
        if (res.status === 429) {
          ttsUnavailableUntil = Date.now() + 6_000;
          throw new Error(`TTS HTTP ${res.status}`);
        }
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          throw new Error(`TTS HTTP ${res.status}`);
        }
        lastError = new Error(`TTS HTTP ${res.status}`);
      } else {
        const blob = await res.blob();
        const valid = await isValidAudioBlob(blob);
        if (!valid) {
          recordVoiceDiagnostic(sourceId, 'invalid-audio', `size=${blob?.size ?? 0}`);
          lastError = new Error('Invalid audio payload');
        } else {
          const tierHeader = res.headers.get('X-SonCa-Voice-Tier');
          const tier: TtsFetchResult['tier'] =
            tierHeader === 'google-female-fallback' ? 'google-female-fallback' : 'gemini-kore';
          return { blob, tier };
        }
      }
    } catch (err) {
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);
      if (externalSignal?.aborted) {
        throw err;
      }
      lastError = err instanceof Error ? err : new Error('Network error');
      recordVoiceDiagnostic(sourceId, 'fetch-exception', `${lastError.message} (attempt ${attempt})`);
      // Do not retry non-transient HTTP errors
      if (/TTS HTTP (400|401|403|429|503)/.test(lastError.message)) {
        throw lastError;
      }
    }

    if (attempt < maxAttempts) {
      await new Promise((r) => window.setTimeout(r, 550));
    }
  }

  throw lastError;
}

export interface SpeakTextOptions {
  enabled?: boolean;
  rate?: number;
  volume?: number;
  lang?: 'vi-VN' | 'en-US';
  tone?: SpeechTone;
  customAudioDataUrl?: string;
  sourceId?: string;
  userTriggered?: boolean;
  forcePlay?: boolean;
  onEnd?: () => void;
}

export function replayLastSpoken(options?: Partial<SpeakTextOptions>) {
  const line = lastSpokenLine ?? {
    text: SONCA_GREETING_SPEECH,
    lang: 'vi-VN' as const,
    tone: 'greeting' as SpeechTone,
  };
  speakText(line.text, {
    ...options,
    lang: options?.lang ?? line.lang,
    tone: options?.tone ?? line.tone,
    customAudioDataUrl: options?.customAudioDataUrl ?? line.customAudioDataUrl,
    userTriggered: true,
  });
}

export function speakText(text: string, options?: SpeakTextOptions) {
  const sourceId = options?.sourceId ?? 'sonca-voice';
  const userTriggered = options?.userTriggered ?? true;
  const enabled = options?.forcePlay ? true : (options?.enabled ?? true);

  if (!enabled) {
    stopSpeaking();
    // NEVER leave an explicitly tapped speaker icon completely unresponsive!
    if (userTriggered) {
      updatePlaybackState(
        {
          activeSourceId: sourceId,
          phase: 'error',
          message: 'Lời cô đang tạm tắt — chạm nút Âm thanh để bật lại nhé!',
          canRetry: false,
        },
        3600
      );
    }
    return;
  }

  const targetLang: 'vi-VN' | 'en-US' = options?.lang ?? 'vi-VN';
  const targetTone: SpeechTone = options?.tone ?? 'instruction';
  const rate = options?.rate ?? 0.9;
  const volume = options?.volume ?? 0.9;
  const cleaned = sanitizeSpeechText(text, targetLang);

  if (!cleaned && !options?.customAudioDataUrl) {
    recordVoiceDiagnostic(sourceId, 'empty-text', 'No speakable content provided');
    if (userTriggered) {
      updatePlaybackState(
        {
          activeSourceId: sourceId,
          phase: 'error',
          message: 'Bé thử nghe lại nhé!',
          canRetry: true,
        },
        3500
      );
    }
    return;
  }

  // Remember line for "Nghe cô nói lại"
  lastSpokenLine = {
    text: cleaned || text,
    lang: targetLang,
    tone: targetTone,
    customAudioDataUrl: options?.customAudioDataUrl,
  };

  // Synchronously unlock AudioContext on explicit user gesture so async WAV never fails to play
  if (userTriggered) {
    unlockAudioOnUserGesture();
    // Clear short cooldown on explicit tap so the user can always retry right away
    ttsUnavailableUntil = 0;
  }

  const cacheKey = makeVoiceCacheKey(cleaned, targetLang, targetTone);

  // Deduplicate rapid repeated clicks on the SAME speaker button while it is already preparing!
  if (
    activePreparingKey === `${sourceId}::${cacheKey}` &&
    currentPlaybackState.phase === 'preparing'
  ) {
    return;
  }

  // Stop any currently playing or pending line so two voices NEVER overlap
  stopSpeaking();
  const mySession = speechSessionId;

  // Step 1: Teacher's real uploaded/recorded voice takes top priority when provided
  if (options?.customAudioDataUrl) {
    playManagedAudioUrl(options.customAudioDataUrl, mySession, {
      sourceId,
      playbackRate: 1.0,
      volume,
      text: cleaned,
      lang: targetLang,
      tone: targetTone,
      onEnd: options.onEnd,
      onErrorFallback: () =>
        speakWithFemaleBrowserFallback(cleaned, mySession, {
          sourceId,
          rate,
          volume,
          lang: targetLang,
          tone: targetTone,
          onEnd: options.onEnd,
        }),
    });
    return;
  }

  // Natural playback speed mapping for preserved female studio voice
  const baseStudioRate = rate <= 0.84 ? 0.9 : rate >= 0.96 ? 1.04 : 0.96;
  const studioPlaybackRate =
    targetTone === 'literacy' ? Math.min(baseStudioRate, 0.9) : baseStudioRate;

  const fallbackFn = () =>
    speakWithFemaleBrowserFallback(cleaned, mySession, {
      sourceId,
      rate,
      volume,
      lang: targetLang,
      tone: targetTone,
      onEnd: options?.onEnd,
    });

  // Step 2: Instant playback from in-memory Gemini Kore ObjectURL cache (or session fallback cache)
  const memCachedUrl = clientTtsUrlCache.get(cacheKey);
  if (memCachedUrl) {
    updateVoiceStatus({
      mode: 'gemini-ai',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (đã lưu sẵn, phát tức thì)',
    });
    playManagedAudioUrl(memCachedUrl, mySession, {
      sourceId,
      playbackRate: studioPlaybackRate,
      volume,
      text: cleaned,
      lang: targetLang,
      tone: targetTone,
      onEnd: options?.onEnd,
      onErrorFallback: fallbackFn,
    });
    return;
  }

  const fbCachedUrl = clientFallbackUrlCache.get(cacheKey);
  if (fbCachedUrl) {
    updateVoiceStatus({
      mode: 'gemini-ai',
      voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
      detail: 'Giọng nữ tiếng Việt dự phòng trực tuyến (phát tức thì trong phiên)',
    });
    playManagedAudioUrl(fbCachedUrl, mySession, {
      sourceId,
      playbackRate: Math.min(1.04, Math.max(0.88, studioPlaybackRate)),
      volume,
      text: cleaned,
      lang: targetLang,
      tone: targetTone,
      onEnd: options?.onEnd,
      onErrorFallback: fallbackFn,
    });
    return;
  }

  // Step 3 & 4: Check IndexedDB persistent cache first; if miss, fetch /api/tts with bounded retry
  activePreparingKey = `${sourceId}::${cacheKey}`;
  updatePlaybackState({
    activeSourceId: sourceId,
    phase: 'preparing',
    message: 'Cô chuẩn bị lời đọc nhé!',
    lastText: cleaned,
    lastLang: targetLang,
    lastTone: targetTone,
  });

  const controller = new AbortController();
  activeAbortController = controller;

  (async () => {
    try {
      // 3a. Persistent IndexedDB cache check (instant & works offline for previously heard Gemini Kore clips!)
      const idbBlob = await getCachedVoiceBlob(cacheKey);
      if (mySession !== speechSessionId) return;

      if (idbBlob) {
        activePreparingKey = null;
        const objectUrl = URL.createObjectURL(idbBlob);
        cacheClientAudioUrl(cacheKey, objectUrl);
        updateVoiceStatus({
          mode: 'gemini-ai',
          voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
          detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (bộ nhớ đệm trên máy)',
        });
        playManagedAudioUrl(objectUrl, mySession, {
          sourceId,
          playbackRate: studioPlaybackRate,
          volume,
          text: cleaned,
          lang: targetLang,
          tone: targetTone,
          onEnd: options?.onEnd,
          onErrorFallback: fallbackFn,
        });
        return;
      }

      // 3b. If TTS server is in short cooldown after network/503 -> strict female browser fallback
      if (Date.now() < ttsUnavailableUntil) {
        activePreparingKey = null;
        fallbackFn();
        return;
      }

      // 4. Request female voice from /api/tts (Gemini Kore primary + seamless server female MP3 backup)
      const { blob: audioBlob, tier } = await fetchTtsAudioWithRetry(
        cleaned,
        targetLang,
        targetTone,
        controller.signal,
        sourceId
      );
      if (mySession !== speechSessionId) return;

      activePreparingKey = null;
      const objectUrl = URL.createObjectURL(audioBlob);

      if (tier === 'gemini-kore') {
        // Persist studio Gemini Kore WAV permanently to IndexedDB
        putCachedVoiceBlob(cacheKey, audioBlob, { lang: targetLang, tone: targetTone }).catch(() => {});
        cacheClientAudioUrl(cacheKey, objectUrl);
        updateVoiceStatus({
          mode: 'gemini-ai',
          voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
          detail: 'Giọng nữ cô giáo mầm non tiếng Việt chuẩn (Gemini AI TTS trực tuyến)',
        });
      } else {
        // Keep seamless female backup in session memory only so Gemini Kore upgrades it once quota refreshes
        cacheFallbackAudioUrl(cacheKey, objectUrl);
        updateVoiceStatus({
          mode: 'gemini-ai',
          voiceLabel: 'SON CA VOICE – LỜI CÔ DỊU DÀNG',
          detail: 'Giọng nữ tiếng Việt dự phòng trực tuyến (tự chuyển về giọng cô AI khi hạn mức mở lại)',
        });
      }

      playManagedAudioUrl(objectUrl, mySession, {
        sourceId,
        playbackRate:
          tier === 'gemini-kore'
            ? studioPlaybackRate
            : Math.min(1.04, Math.max(0.88, studioPlaybackRate)),
        volume,
        text: cleaned,
        lang: targetLang,
        tone: targetTone,
        onEnd: options?.onEnd,
        onErrorFallback: fallbackFn,
      });
    } catch (err) {
      if (mySession !== speechSessionId) return;
      activePreparingKey = null;
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'AbortError') return;
      fallbackFn();
    }
  })();
}

// ============================================================================
// SMART AUDIO BANK & PRE-WARMING FOR PRESCHOOL ACTIVITIES
// ============================================================================

export async function isVoiceClipCached(
  text: string,
  options?: { lang?: 'vi-VN' | 'en-US'; tone?: SpeechTone }
): Promise<boolean> {
  const lang = options?.lang ?? 'vi-VN';
  const tone = options?.tone ?? 'instruction';
  const cleaned = sanitizeSpeechText(text, lang);
  if (!cleaned) return false;
  const key = makeVoiceCacheKey(cleaned, lang, tone);
  if (clientTtsUrlCache.has(key)) return true;
  return hasCachedVoiceBlob(key);
}

// Silently generate & store a clip in IndexedDB WITHOUT playing it
export async function ensureVoiceClipCached(
  text: string,
  options?: { lang?: 'vi-VN' | 'en-US'; tone?: SpeechTone; signal?: AbortSignal }
): Promise<'cached' | 'generated' | 'skipped' | 'failed'> {
  const lang = options?.lang ?? 'vi-VN';
  const tone = options?.tone ?? 'instruction';
  const cleaned = sanitizeSpeechText(text, lang);
  if (!cleaned) return 'skipped';

  const key = makeVoiceCacheKey(cleaned, lang, tone);
  if (clientTtsUrlCache.has(key) || (await hasCachedVoiceBlob(key))) {
    return 'cached';
  }
  if (Date.now() < ttsUnavailableUntil) return 'failed';

  try {
    const { blob, tier } = await fetchTtsAudioWithRetry(cleaned, lang, tone, options?.signal, 'prewarm');
    if (tier === 'gemini-kore') {
      await putCachedVoiceBlob(key, blob, { lang, tone });
    } else {
      cacheFallbackAudioUrl(key, URL.createObjectURL(blob));
    }
    return 'generated';
  } catch {
    return 'failed';
  }
}

export interface VoiceBatchItem {
  text: string;
  lang?: 'vi-VN' | 'en-US';
  tone?: SpeechTone;
}

export interface VoiceBatchProgress {
  completed: number;
  total: number;
  cached: number;
  generated: number;
  failed: number;
}

export async function prepareVoiceBatch(
  items: VoiceBatchItem[],
  options?: {
    signal?: AbortSignal;
    onProgress?: (progress: VoiceBatchProgress) => void;
  }
): Promise<VoiceBatchProgress> {
  // Deduplicate by exact cache key
  const seen = new Set<string>();
  const uniqueItems: Array<{ text: string; lang: 'vi-VN' | 'en-US'; tone: SpeechTone }> = [];
  for (const item of items) {
    const lang = item.lang ?? 'vi-VN';
    const tone = item.tone ?? 'instruction';
    const cleaned = sanitizeSpeechText(item.text, lang);
    if (!cleaned) continue;
    const key = makeVoiceCacheKey(cleaned, lang, tone);
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueItems.push({ text: cleaned, lang, tone });
  }

  const progress: VoiceBatchProgress = {
    completed: 0,
    total: uniqueItems.length,
    cached: 0,
    generated: 0,
    failed: 0,
  };
  options?.onProgress?.({ ...progress });

  for (const item of uniqueItems) {
    if (options?.signal?.aborted) break;
    const result = await ensureVoiceClipCached(item.text, {
      lang: item.lang,
      tone: item.tone,
      signal: options?.signal,
    });
    if (result === 'cached') progress.cached += 1;
    else if (result === 'generated') progress.generated += 1;
    else if (result === 'failed') progress.failed += 1;

    progress.completed += 1;
    options?.onProgress?.({ ...progress });

    // Gentle pacing after actual network generation to respect rate limits
    if (result === 'generated' && !options?.signal?.aborted) {
      await new Promise((r) => window.setTimeout(r, 220));
    }
  }

  return progress;
}

// Helper to resolve guaranteed non-empty spoken content for any built-in or custom activity
export function resolveActivityVoiceScript(activity: {
  title?: string;
  voiceInstruction?: string;
  instruction?: string;
  voicePrompt?: string;
  worldId?: number;
  interactionType?: string;
  kind?: string;
  payload?: unknown;
}): {
  text: string;
  tone: SpeechTone;
  lang: 'vi-VN' | 'en-US';
  hasOwnPrompt: boolean;
} {
  const voiceInstruction =
    typeof activity.voiceInstruction === 'string' ? activity.voiceInstruction.trim() : '';
  const voicePrompt = typeof activity.voicePrompt === 'string' ? activity.voicePrompt.trim() : '';
  const instruction = typeof activity.instruction === 'string' ? activity.instruction.trim() : '';
  const title = typeof activity.title === 'string' ? activity.title.trim() : '';

  const text =
    voiceInstruction ||
    voicePrompt ||
    instruction ||
    title ||
    'Bé hãy cùng cô khám phá hoạt động vui này nhé!';
  const kind = activity.interactionType || activity.kind;
  const tone: SpeechTone =
    kind === 'storybook'
      ? 'story'
      : kind === 'stem_lab'
      ? 'stem'
      : activity.worldId === 1 || activity.worldId === 2
      ? 'literacy'
      : 'instruction';

  return {
    text,
    tone,
    lang: 'vi-VN',
    hasOwnPrompt: Boolean(voiceInstruction || voicePrompt || instruction),
  };
}

// ============================================================================
// PEDAGOGICAL PRESCHOOL VOICE PHRASES (7 POSITIVE SITUATIONS — ZERO PRESSURE)
// ============================================================================

export const SONCA_GREETING_SPEECH =
  'Xin chào bé yêu! Cô rất vui khi được gặp con. Hôm nay, cô và bé sẽ cùng bạn Sơn Ca khám phá thật nhiều điều kỳ diệu nhé!';

export const SONCA_RELAX_SPEECH =
  'Bé đã khám phá được rất nhiều điều thú vị rồi. Bây giờ, chúng mình cùng nghỉ ngơi và vận động một chút nhé!';

export const SONCA_STEM_INTRO_PHRASES = [
  'Ồ! Điều gì sắp xảy ra nhỉ? Bé hãy thử đoán cùng cô nào!',
  'Thật thú vị! Bé hãy quan sát thật kỹ và thử đoán xem chuyện gì sẽ xảy ra tiếp theo nhé!',
];

// Gentle, warm, non-punitive retry phrases (used when child explores another option)
export const SUPPORT_PHRASES = [
  'Không sao đâu con! Mình cùng thử thêm một lần nữa nhé. Cô tin con sẽ làm được!',
  'Bé thử quan sát kỹ thêm một chút nhé!',
  'Gần đúng rồi con ơi, mình cùng chọn lại xem nào!',
  'Chúng mình cùng khám phá lại thật vui nhé!',
];

// Alias kept for seamless compatibility with all existing activity components
export const ENCOURAGEMENT_PHRASES = SUPPORT_PHRASES;

// Warm, joyful celebration phrases on completion
export const CELEBRATION_PHRASES = [
  'Tuyệt vời! Con đã làm rất tốt. Cô rất vui vì sự cố gắng của con!',
  'Ôi, tuyệt vời! Con đã tìm được câu trả lời rồi!',
  'Bé giỏi lắm, mình cùng khám phá tiếp nhé!',
  'Hoan hô bé đã hoàn thành hoạt động này!',
];

// Curated Core Preschool Audio Bank (frequently used greetings, encouragement, 29 Vietnamese letters, numbers 0-10, colors, shapes)
export const CORE_PRESCHOOL_VOICE_BANK: VoiceBatchItem[] = [
  { text: SONCA_GREETING_SPEECH, lang: 'vi-VN', tone: 'greeting' },
  { text: SONCA_RELAX_SPEECH, lang: 'vi-VN', tone: 'relax' },
  ...CELEBRATION_PHRASES.map((text) => ({ text, lang: 'vi-VN' as const, tone: 'encouragement' as const })),
  ...SUPPORT_PHRASES.map((text) => ({ text, lang: 'vi-VN' as const, tone: 'support' as const })),
  ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map((n) => ({
    text: n,
    lang: 'vi-VN' as const,
    tone: 'literacy' as const,
  })),
  ...[
    'A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L',
    'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y',
  ].map((letter) => ({
    text: `Chữ ${letter}`,
    lang: 'vi-VN' as const,
    tone: 'literacy' as const,
  })),
  ...[
    'Màu đỏ', 'Màu vàng', 'Màu xanh dương', 'Màu xanh lá', 'Màu cam', 'Màu tím',
    'Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật',
  ].map((word) => ({
    text: word,
    lang: 'vi-VN' as const,
    tone: 'literacy' as const,
  })),
  { text: 'Hello! Welcome to Son Ca Smart Kids!', lang: 'en-US', tone: 'greeting' },
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
