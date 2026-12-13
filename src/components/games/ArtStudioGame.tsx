import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, RotateCcw, Save, Undo2 } from 'lucide-react';
import type { ArtStudioPayload, InclusiveSettings } from '../../types/app';
import {
  playCorrectChime,
  playInstrumentSound,
  playTapSound,
  speakText,
} from '../../utils/audio';
import { VoiceSpeakerButton } from '../VoiceSpeakerButton';

interface ArtStudioGameProps {
  payload: ArtStudioPayload;
  activityTitle: string;
  inclusive: InclusiveSettings;
  onSaveArtwork?: (title: string, dataUrl: string) => void;
  onComplete: () => void;
}

const PALETTE = [
  { name: 'Đỏ dâu', hex: '#F43F5E' },
  { name: 'Cam ấm', hex: '#FB923C' },
  { name: 'Vàng nắng', hex: '#FACC15' },
  { name: 'Xanh lá', hex: '#4ADE80' },
  { name: 'Xanh da trời', hex: '#38BDF8' },
  { name: 'Tím lavender', hex: '#A855F7' },
  { name: 'Hồng đào', hex: '#F472B6' },
  { name: 'Nâu đất', hex: '#92400E' },
  { name: 'Đen chì', hex: '#1E293B' },
];

const STICKERS = ['🌞', '🌈', '🌸', '🦋', '🐰', '⭐', '🌳', '❤️'];

const XYLOPHONE_NOTES = [
  { label: 'Đồ', freq: 523.25, color: 'bg-[#FB7185]', height: 'h-40' },
  { label: 'Rê', freq: 587.33, color: 'bg-[#FB923C]', height: 'h-36' },
  { label: 'Mi', freq: 659.25, color: 'bg-[#FACC15]', height: 'h-32' },
  { label: 'Fa', freq: 698.46, color: 'bg-[#4ADE80]', height: 'h-28' },
  { label: 'Sol', freq: 783.99, color: 'bg-[#38BDF8]', height: 'h-26' },
  { label: 'La', freq: 880.0, color: 'bg-[#818CF8]', height: 'h-24' },
  { label: 'Si', freq: 987.77, color: 'bg-[#C084FC]', height: 'h-22' },
  { label: 'Đố', freq: 1046.5, color: 'bg-[#F472B6]', height: 'h-20' },
];

export const ArtStudioGame: React.FC<ArtStudioGameProps> = ({
  payload,
  activityTitle,
  inclusive,
  onSaveArtwork,
  onComplete,
}) => {
  const [selectedColor, setSelectedColor] = useState(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState(10);
  const [isEraser, setIsEraser] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Canvas refs for free_draw and stroke_trace
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);
  const [strokeCount, setStrokeCount] = useState(0);

  // Coloring fill state
  const [regionFills, setRegionFills] = useState<Record<string, string>>({});

  // Shape collage state
  const [collageShapes, setCollageShapes] = useState<
    { id: string; kind: 'circle' | 'square' | 'triangle' | 'star'; color: string; x: number; y: number }[]
  >([]);

  // Music notes played counter
  const [notesPlayed, setNotesPlayed] = useState(0);

  // Initialize Canvas for free_draw or stroke_trace
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (payload.artMode === 'stroke_trace') {
      ctx.save();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 12]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      const t = payload.traceType ?? 'circle';
      if (t === 'vertical') {
        [150, 300, 450].forEach((x) => {
          ctx.moveTo(x, 55);
          ctx.lineTo(x, 285);
        });
      } else if (t === 'horizontal') {
        [95, 170, 245].forEach((y) => {
          ctx.moveTo(90, y);
          ctx.lineTo(510, y);
        });
      } else if (t === 'circle') {
        ctx.arc(300, 170, 105, 0, Math.PI * 2);
      } else if (t === 'curved') {
        ctx.arc(330, 170, 100, Math.PI * 0.35, Math.PI * 1.65);
      } else if (t === 'hook') {
        ctx.moveTo(240, 120);
        ctx.quadraticCurveTo(300, 50, 350, 120);
        ctx.lineTo(350, 270);
      } else {
        ctx.moveTo(60, 170);
        ctx.bezierCurveTo(140, 70, 220, 270, 300, 170);
        ctx.bezierCurveTo(380, 70, 460, 270, 540, 170);
      }
      ctx.stroke();
      ctx.restore();
    }

    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    setStrokeCount(0);
  };

  useEffect(() => {
    if (payload.artMode === 'free_draw' || payload.artMode === 'stroke_trace') {
      initCanvas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : selectedColor;
    ctx.lineWidth = isEraser ? 24 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 20) historyRef.current.shift();
    setStrokeCount((s) => s + 1);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    ctx.putImageData(prev, 0, 0);
  };

  const stampSticker = (emoji: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    playTapSound(inclusive.musicEffectsEnabled);
    ctx.font = '46px serif';
    const x = 70 + Math.random() * (canvas.width - 140);
    const y = 80 + Math.random() * (canvas.height - 140);
    ctx.fillText(emoji, x, y);
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    setStrokeCount((s) => s + 1);
  };

  const saveCanvasToGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onSaveArtwork) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveArtwork(payload.canvasTheme ?? activityTitle, dataUrl);
    setSavedToast(true);
    playCorrectChime(inclusive.musicEffectsEnabled);
    setTimeout(() => setSavedToast(false), 2400);
  };

  // --- MODE: MUSIC PLAY ---
  if (payload.artMode === 'music_play') {
    return (
      <div className="space-y-6 text-center">
        <p className="text-lg font-display font-bold text-[#1E293B]">
          {payload.musicPrompt ?? 'Chạm vào các phím đàn cầu vồng và nhạc cụ để sáng tác bản nhạc vui nhé!'}
        </p>

        {/* Rainbow Xylophone */}
        <div className="bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-3xl p-5 sm:p-6">
          <div className="flex items-end justify-center gap-2 sm:gap-3 h-44">
            {XYLOPHONE_NOTES.map((note) => (
              <button
                key={note.label}
                type="button"
                onClick={() => {
                  playInstrumentSound('xylophone', note.freq, inclusive.musicEffectsEnabled);
                  setNotesPlayed((n) => n + 1);
                }}
                className={`${note.color} ${note.height} flex-1 max-w-[68px] rounded-2xl text-white font-display font-bold text-base sm:text-lg shadow-md hover:-translate-y-1 active:scale-95 transition-transform flex flex-col items-center justify-end pb-3 cursor-pointer`}
              >
                <span className="w-3 h-3 rounded-full bg-white/70 mb-auto mt-3" />
                {note.label}
              </button>
            ))}
          </div>
        </div>

        {/* Extra Percussion & Wind Instruments */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
          {[
            { label: 'Trống vui', emoji: '🥁', inst: 'drum' as const, freq: 180 },
            { label: 'Chuông ngân', emoji: '🔔', inst: 'bell' as const, freq: 784 },
            { label: 'Sáo trúc', emoji: '🪈', inst: 'flute' as const, freq: 659 },
            { label: 'Đàn Piano', emoji: '🎹', inst: 'piano' as const, freq: 523 },
          ].map((ins) => (
            <button
              key={ins.label}
              type="button"
              onClick={() => {
                playInstrumentSound(ins.inst, ins.freq, inclusive.musicEffectsEnabled);
                setNotesPlayed((n) => n + 1);
              }}
              className="bg-white border-2 border-[#E2E8F0] hover:border-[#38BDF8] rounded-2xl p-4 flex flex-col items-center gap-1 active:scale-95 transition-transform shadow-xs cursor-pointer"
            >
              <span className="text-4xl">{ins.emoji}</span>
              <span className="font-bold text-sm text-[#1E293B]">{ins.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onComplete()}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-lg shadow-md cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          Hoàn thành buổi biểu diễn âm nhạc! ({notesPlayed} âm thanh đã chơi)
        </button>
      </div>
    );
  }

  // --- MODE: COLOR FILL SVG ---
  if (payload.artMode === 'color_fill') {
    const fillPart = (partId: string) => {
      playTapSound(inclusive.musicEffectsEnabled);
      setRegionFills((prev) => ({ ...prev, [partId]: selectedColor }));
    };
    const getFill = (partId: string) => regionFills[partId] ?? '#FFFFFF';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setSelectedColor(c.hex)}
              title={c.name}
              aria-label={c.name}
              className={`w-10 h-10 rounded-full border-3 transition-transform cursor-pointer ${
                selectedColor === c.hex ? 'border-[#0F172A] scale-115 shadow-md' : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <div className="bg-white border-2 border-[#E2E8F0] rounded-3xl p-4 flex items-center justify-center">
          <svg viewBox="0 0 360 260" className="w-full max-w-md h-auto cursor-pointer select-none">
            {payload.coloringTemplate === 'flower' ? (
              <>
                <rect x="0" y="0" width="360" height="260" rx="18" fill={getFill('bg')} stroke="#E2E8F0" strokeWidth="2" onClick={() => fillPart('bg')} />
                <rect x="172" y="135" width="16" height="105" rx="8" fill={getFill('stem')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('stem')} />
                <ellipse cx="145" cy="195" rx="28" ry="14" transform="rotate(-25 145 195)" fill={getFill('leaf1')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('leaf1')} />
                <ellipse cx="215" cy="195" rx="28" ry="14" transform="rotate(25 215 195)" fill={getFill('leaf2')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('leaf2')} />
                {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
                  <ellipse
                    key={deg}
                    cx={180 + Math.cos((deg * Math.PI) / 180) * 48}
                    cy={100 + Math.sin((deg * Math.PI) / 180) * 48}
                    rx="28"
                    ry="22"
                    fill={getFill(`petal-${idx}`)}
                    stroke="#1E293B"
                    strokeWidth="3"
                    onClick={() => fillPart(`petal-${idx}`)}
                  />
                ))}
                <circle cx="180" cy="100" r="32" fill={getFill('center')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('center')} />
              </>
            ) : payload.coloringTemplate === 'butterfly' ? (
              <>
                <rect x="0" y="0" width="360" height="260" rx="18" fill={getFill('bg')} stroke="#E2E8F0" strokeWidth="2" onClick={() => fillPart('bg')} />
                <ellipse cx="120" cy="95" rx="62" ry="44" fill={getFill('w1')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('w1')} />
                <ellipse cx="240" cy="95" rx="62" ry="44" fill={getFill('w2')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('w2')} />
                <ellipse cx="132" cy="168" rx="46" ry="34" fill={getFill('w3')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('w3')} />
                <ellipse cx="228" cy="168" rx="46" ry="34" fill={getFill('w4')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('w4')} />
                <rect x="166" y="70" width="28" height="125" rx="14" fill={getFill('body')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('body')} />
                <circle cx="180" cy="60" r="20" fill={getFill('head')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('head')} />
              </>
            ) : payload.coloringTemplate === 'fish' ? (
              <>
                <rect x="0" y="0" width="360" height="260" rx="18" fill={getFill('sea')} stroke="#E2E8F0" strokeWidth="2" onClick={() => fillPart('sea')} />
                <polygon points="250,130 325,75 325,185" fill={getFill('tail')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('tail')} />
                <ellipse cx="170" cy="130" rx="95" ry="62" fill={getFill('body')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('body')} />
                <polygon points="150,70 195,35 215,75" fill={getFill('fin1')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('fin1')} />
                <circle cx="122" cy="115" r="12" fill="#1E293B" />
                <circle cx="118" cy="111" r="4" fill="#FFFFFF" />
              </>
            ) : (
              // Default cozy House / Tree / Train coloring template
              <>
                <rect x="0" y="0" width="360" height="190" fill={getFill('sky')} onClick={() => fillPart('sky')} />
                <rect x="0" y="190" width="360" height="70" fill={getFill('grass')} onClick={() => fillPart('grass')} />
                <circle cx="62" cy="52" r="28" fill={getFill('sun')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('sun')} />
                <polygon points="95,120 185,48 275,120" fill={getFill('roof')} stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" onClick={() => fillPart('roof')} />
                <rect x="112" y="120" width="146" height="96" fill={getFill('wall')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('wall')} />
                <rect x="164" y="158" width="42" height="58" rx="6" fill={getFill('door')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('door')} />
                <rect x="125" y="138" width="28" height="28" rx="4" fill={getFill('win1')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('win1')} />
                <rect x="217" y="138" width="28" height="28" rx="4" fill={getFill('win2')} stroke="#1E293B" strokeWidth="3" onClick={() => fillPart('win2')} />
              </>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRegionFills({})}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-[#CBD5E1] text-[#334155] font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Tô lại màu mới
          </button>
          <button
            type="button"
            onClick={() => onComplete()}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-lg cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Bé đã tô xong bức tranh!
          </button>
        </div>
      </div>
    );
  }

  // --- MODE: SHAPE COLLAGE ---
  if (payload.artMode === 'shape_collage') {
    const addShape = (kind: 'circle' | 'square' | 'triangle' | 'star') => {
      playTapSound(inclusive.musicEffectsEnabled);
      setCollageShapes((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          kind,
          color: selectedColor,
          x: 15 + ((prev.length * 17) % 68),
          y: 18 + ((prev.length * 19) % 58),
        },
      ]);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PALETTE.slice(0, 7).map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setSelectedColor(c.hex)}
              className={`w-9 h-9 rounded-full border-3 cursor-pointer ${
                selectedColor === c.hex ? 'border-[#0F172A] scale-110' : 'border-white'
              }`}
              style={{ backgroundColor: c.hex }}
              aria-label={c.name}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {[
            { kind: 'circle' as const, label: 'Thêm Hình tròn', icon: '⚪' },
            { kind: 'square' as const, label: 'Thêm Hình vuông', icon: '⬜' },
            { kind: 'triangle' as const, label: 'Thêm Tam giác', icon: '🔺' },
            { kind: 'star' as const, label: 'Thêm Ngôi sao', icon: '⭐' },
          ].map((btn) => (
            <button
              key={btn.kind}
              type="button"
              onClick={() => addShape(btn.kind)}
              className="px-4 py-2.5 rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0284C7] font-bold text-sm text-[#1E293B] cursor-pointer"
            >
              {btn.icon} {btn.label}
            </button>
          ))}
        </div>

        <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#F0F9FF] to-[#FEF9C3]/60 border-2 border-dashed border-[#7DD3FC] overflow-hidden">
          {collageShapes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#64748B] px-4 text-center">
              Chạm vào các hình học ở trên để ghép thành bức tranh sáng tạo của bé nhé!
            </div>
          )}
          {collageShapes.map((sh) => (
            <button
              key={sh.id}
              type="button"
              onClick={() => setCollageShapes((prev) => prev.filter((s) => s.id !== sh.id))}
              title="Chạm vào hình để gỡ bỏ"
              className="absolute animate-bloom cursor-pointer hover:scale-110 transition-transform"
              style={{ left: `${sh.x}%`, top: `${sh.y}%` }}
            >
              {sh.kind === 'circle' && (
                <div className="w-16 h-16 rounded-full shadow-sm" style={{ backgroundColor: sh.color }} />
              )}
              {sh.kind === 'square' && (
                <div className="w-16 h-16 rounded-xl shadow-sm" style={{ backgroundColor: sh.color }} />
              )}
              {sh.kind === 'triangle' && (
                <div
                  className="w-0 h-0"
                  style={{
                    borderLeft: '36px solid transparent',
                    borderRight: '36px solid transparent',
                    borderBottom: `64px solid ${sh.color}`,
                  }}
                />
              )}
              {sh.kind === 'star' && <span className="text-5xl">⭐</span>}
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setCollageShapes([])}
            className="px-5 py-3 rounded-2xl bg-white border border-[#CBD5E1] font-bold text-sm text-[#475569] cursor-pointer"
          >
            Xếp lại
          </button>
          <button
            type="button"
            onClick={() => onComplete()}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-lg cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            Hoàn thành bức tranh ghép hình!
          </button>
        </div>
      </div>
    );
  }

  // --- MODE: FREE DRAW & STROKE TRACE (HTML5 Canvas) ---
  return (
    <div className="space-y-4">
      {payload.traceLabel && (
        <p className="text-center font-display font-bold text-lg text-[#0369A1]">
          {payload.traceLabel}
        </p>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setSelectedColor(c.hex);
                setIsEraser(false);
              }}
              aria-label={c.name}
              className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                !isEraser && selectedColor === c.hex ? 'border-[#0F172A] scale-115' : 'border-white'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[6, 12, 20].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setBrushSize(sz);
                setIsEraser(false);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                !isEraser && brushSize === sz ? 'bg-[#0284C7] text-white' : 'bg-[#F1F5F9] text-[#475569]'
              }`}
            >
              {sz === 6 ? 'Nét mảnh' : sz === 12 ? 'Nét vừa' : 'Nét to'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              isEraser ? 'bg-[#FB7185] text-white' : 'bg-[#F1F5F9] text-[#475569]'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            Tẩy
          </button>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Hoàn tác
          </button>
          <button
            type="button"
            onClick={initCanvas}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm mới
          </button>
          <VoiceSpeakerButton
            sourceId="art-studio-guide"
            onClick={() =>
              speakText(
                payload.artMode === 'stroke_trace'
                  ? `Bé hãy chọn màu sắc yêu thích rồi tô nhẹ theo đường nét đứt trong hoạt động ${activityTitle} nhé!`
                  : `Bé hãy chọn màu sắc và hình dán yêu thích để vẽ bức tranh thật đẹp trong hoạt động ${activityTitle} nhé!`,
                {
                  enabled: inclusive.soundEnabled,
                  rate: inclusive.speechRate,
                  volume: inclusive.voiceVolume,
                  tone: 'instruction',
                  sourceId: 'art-studio-guide',
                  userTriggered: true,
                }
              )
            }
            label="Nghe hướng dẫn"
            size="sm"
            variant="soft"
            reduceMotion={inclusive.reduceMotion}
          />
        </div>
      </div>

      {/* Stickers for free draw */}
      {payload.artMode === 'free_draw' && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-bold text-[#64748B]">Thêm hình dán xinh:</span>
          {STICKERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => stampSticker(st)}
              className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#38BDF8] text-2xl flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {/* HTML5 Canvas */}
      <div className="bg-white border-3 border-[#BAE6FD] rounded-3xl overflow-hidden shadow-inner">
        <canvas
          ref={canvasRef}
          width={600}
          height={340}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full h-auto touch-none cursor-crosshair block"
        />
      </div>

      {savedToast && (
        <p className="text-center text-sm font-bold text-[#15803D] bg-[#DCFCE7] rounded-2xl py-2 px-4 animate-bloom">
          Đã lưu tranh vào “Triển lãm của bé” trong Khu vườn trưởng thành!
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {payload.artMode === 'free_draw' && onSaveArtwork && (
          <button
            type="button"
            onClick={saveCanvasToGallery}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-bold text-base cursor-pointer"
          >
            <Save className="w-5 h-5" />
            Lưu tranh vào Triển lãm của bé
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (payload.artMode === 'free_draw' && onSaveArtwork && strokeCount > 0) {
              const canvas = canvasRef.current;
              if (canvas) {
                onSaveArtwork(payload.canvasTheme ?? activityTitle, canvas.toDataURL('image/png'));
              }
            }
            onComplete();
          }}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-bold text-lg cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          Hoàn thành tác phẩm!
        </button>
      </div>
    </div>
  );
};
