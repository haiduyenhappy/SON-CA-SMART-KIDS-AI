import React, { useEffect, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import {
  subscribeVoicePlayback,
  togglePauseSpeaking,
  type VoicePlaybackState,
} from '../utils/audio';

interface VoiceSpeakerButtonProps {
  sourceId: string;
  onClick: () => void;
  label?: string;
  preparingLabel?: string;
  speakingLabel?: string;
  size?: 'sm' | 'md' | 'lg' | 'icon';
  variant?: 'soft' | 'primary' | 'warm' | 'emerald' | 'sky' | 'purple' | 'ghost';
  reduceMotion?: boolean;
  showPauseWhileSpeaking?: boolean;
  showFeedbackBanner?: boolean;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<VoiceSpeakerButtonProps['variant']>, string> = {
  soft: 'bg-white/95 text-[#146585] border-2 border-[#BAE6FD] hover:bg-[#F0F9FF] shadow-sm',
  primary:
    'bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] text-white border-2 border-white/80 hover:brightness-105 shadow-[0_6px_16px_rgba(14,165,233,0.28)]',
  warm: 'bg-[#FFF7E6] text-[#B45309] border-2 border-[#FDE68A] hover:bg-[#FEF3C7] shadow-sm',
  emerald:
    'bg-[#ECFDF5] text-[#047857] border-2 border-[#A7F3D0] hover:bg-[#D1FAE5] shadow-sm',
  sky: 'bg-[#E0F2FE] text-[#0369A1] border-2 border-[#7DD3FC] hover:bg-[#BAE6FD] shadow-sm',
  purple:
    'bg-[#F5F3FF] text-[#6D28D9] border-2 border-[#DDD6FE] hover:bg-[#EDE9FE] shadow-sm',
  ghost:
    'bg-white/80 text-slate-700 border border-slate-200 hover:bg-slate-50 shadow-sm',
};

const SIZE_CLASSES: Record<NonNullable<VoiceSpeakerButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs sm:text-sm gap-1.5 rounded-full',
  md: 'px-4 py-2.5 text-sm sm:text-base gap-2 rounded-full',
  lg: 'px-5 py-3 text-base sm:text-lg gap-2.5 rounded-full',
  icon: 'w-11 h-11 justify-center rounded-full p-0',
};

export const VoiceSpeakerButton: React.FC<VoiceSpeakerButtonProps> = ({
  sourceId,
  onClick,
  label = 'Nghe cô đọc',
  preparingLabel = 'Cô chuẩn bị lời đọc nhé!',
  speakingLabel = 'Cô đang đọc...',
  size = 'md',
  variant = 'soft',
  reduceMotion = false,
  showPauseWhileSpeaking = false,
  showFeedbackBanner = true,
  className = '',
  ariaLabel,
  disabled = false,
}) => {
  const [playback, setPlayback] = useState<VoicePlaybackState>({
    activeSourceId: null,
    phase: 'idle',
  });

  useEffect(() => {
    return subscribeVoicePlayback(setPlayback);
  }, []);

  const isMine = playback.activeSourceId === sourceId;
  const isPreparing = isMine && playback.phase === 'preparing';
  const isSpeaking = isMine && playback.phase === 'speaking';
  const isPaused = isMine && playback.phase === 'paused';
  const isError = isMine && playback.phase === 'error';

  const handleMainClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    if (isPaused) {
      togglePauseSpeaking();
      return;
    }
    onClick();
  };

  const handlePauseToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    togglePauseSpeaking();
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4 sm:w-5 sm:h-5';

  const activeRingClass = isSpeaking
    ? 'ring-2 ring-sky-300/90 ring-offset-1'
    : isPreparing
    ? 'ring-2 ring-amber-200/90'
    : isError
    ? 'ring-2 ring-amber-300 bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]'
    : '';

  const resolvedLabel = isPreparing
    ? size === 'sm'
      ? 'Đang chuẩn bị...'
      : preparingLabel
    : isSpeaking
    ? speakingLabel
    : isPaused
    ? 'Tiếp tục nghe'
    : isError
    ? 'Nghe lại nhé'
    : label;

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleMainClick}
          disabled={disabled}
          aria-label={ariaLabel || resolvedLabel}
          title={
            isError && playback.message
              ? playback.message
              : isPreparing
              ? preparingLabel
              : ariaLabel || label
          }
          className={`inline-flex items-center font-bold transition-all active:scale-95 disabled:opacity-50 ${
            SIZE_CLASSES[size]
          } ${VARIANT_CLASSES[variant]} ${activeRingClass} ${className}`}
        >
          {isPreparing ? (
            <Loader2 className={`${iconSize} shrink-0 ${reduceMotion ? '' : 'animate-spin'}`} />
          ) : isPaused ? (
            <Play className={`${iconSize} shrink-0`} />
          ) : isError ? (
            <RotateCcw className={`${iconSize} shrink-0`} />
          ) : (
            <Volume2
              className={`${iconSize} shrink-0 ${
                isSpeaking && !reduceMotion ? 'animate-pulse' : ''
              }`}
            />
          )}

          {size !== 'icon' && <span className="leading-snug">{resolvedLabel}</span>}

          {/* Gentle 3-bar soundwave while speaking (never flashes rapidly) */}
          {isSpeaking && size !== 'icon' && (
            <span className="inline-flex items-end gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
              <span
                className={`w-1 rounded-full bg-current opacity-80 ${
                  reduceMotion ? 'h-2' : 'h-2 animate-pulse'
                }`}
              />
              <span
                className={`w-1 rounded-full bg-current ${
                  reduceMotion ? 'h-3' : 'h-3.5 animate-pulse'
                }`}
                style={reduceMotion ? undefined : { animationDelay: '180ms' }}
              />
              <span
                className={`w-1 rounded-full bg-current opacity-80 ${
                  reduceMotion ? 'h-2' : 'h-2.5 animate-pulse'
                }`}
                style={reduceMotion ? undefined : { animationDelay: '340ms' }}
              />
            </span>
          )}
        </button>

        {showPauseWhileSpeaking && (isSpeaking || isPaused) && (
          <button
            type="button"
            onClick={handlePauseToggle}
            aria-label={isPaused ? 'Tiếp tục nghe lời cô' : 'Tạm dừng lời cô'}
            title={isPaused ? 'Tiếp tục nghe' : 'Tạm dừng'}
            className="w-9 h-9 rounded-full bg-white/95 border-2 border-sky-200 text-sky-700 hover:bg-sky-50 inline-flex items-center justify-center shadow-sm transition-all active:scale-95"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Gentle child-friendly status feedback when preparing (in icon mode) or retry needed */}
      {showFeedbackBanner && isPreparing && size === 'icon' && (
        <span className="text-[11px] font-bold text-[#0369A1] bg-[#F0F9FF] border border-[#BAE6FD] px-2.5 py-0.5 rounded-full whitespace-nowrap">
          {preparingLabel}
        </span>
      )}
      {showFeedbackBanner && isError && playback.message && (
        <span className="text-xs font-bold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1 rounded-full text-center max-w-xs leading-snug">
          {playback.message}
        </span>
      )}
    </div>
  );
};
