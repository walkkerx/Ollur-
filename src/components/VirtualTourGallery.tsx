import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';

export interface TourScene {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  hotspots: Array<{
    targetSceneId: string;
    label: string;
    xPct: number; // 0..100 position along scene width
    yPct: number; // 0..100 vertical position
  }>;
}

interface VirtualTourGalleryProps {
  roomName: string;
  propertyName: string;
  roomPhotos: string[];
  compact?: boolean;
  onExpand?: () => void;
  onCloseModal?: () => void;
}

function buildScenes(roomName: string, roomPhotos: string[]): TourScene[] {
  const uniquePhotos = Array.from(new Set(roomPhotos.filter(Boolean)));
  const primary = uniquePhotos[0] || OLLUR_MEDIA.builderPod;
  const secondary = uniquePhotos[1] || OLLUR_MEDIA.workLounge;
  const tertiary = uniquePhotos[2] || OLLUR_MEDIA.privateEnsuite;
  const kitchen = OLLUR_MEDIA.canteenKitchen;
  const courtyard = OLLUR_MEDIA.heroCourtyard;

  return [
    {
      id: 'room',
      label: roomName.length > 22 ? 'Main Room' : roomName,
      subtitle: 'Bed, storage, lighting & curtains',
      imageUrl: primary,
      hotspots: [
        { targetSceneId: 'desk', label: 'Work Lounge', xPct: 72, yPct: 54 },
        { targetSceneId: 'bath', label: 'Room & Bath', xPct: 26, yPct: 58 },
      ],
    },
    {
      id: 'desk',
      label: 'Work Lounge',
      subtitle: 'Bright desks, fast Wi-Fi & backup power',
      imageUrl: secondary,
      hotspots: [
        { targetSceneId: 'room', label: 'Back to Room', xPct: 24, yPct: 56 },
        { targetSceneId: 'kitchen', label: 'Kitchen & Meals', xPct: 74, yPct: 52 },
      ],
    },
    {
      id: 'bath',
      label: 'Comfort & Bath',
      subtitle: 'Clean tiled washroom & fresh linens',
      imageUrl: tertiary,
      hotspots: [
        { targetSceneId: 'room', label: 'Back to Room', xPct: 54, yPct: 56 },
        { targetSceneId: 'courtyard', label: 'Rooftop & Yard', xPct: 80, yPct: 48 },
      ],
    },
    {
      id: 'kitchen',
      label: 'Kitchen & Dining',
      subtitle: 'Shared kitchen & daily house meals',
      imageUrl: kitchen,
      hotspots: [
        { targetSceneId: 'desk', label: 'Work Lounge', xPct: 28, yPct: 54 },
        { targetSceneId: 'courtyard', label: 'Rooftop & Yard', xPct: 74, yPct: 48 },
      ],
    },
    {
      id: 'courtyard',
      label: 'Rooftop & Yard',
      subtitle: 'Fresh air, coffee breaks & Sunday dinners',
      imageUrl: courtyard,
      hotspots: [
        { targetSceneId: 'kitchen', label: 'Kitchen & Dining', xPct: 30, yPct: 56 },
        { targetSceneId: 'room', label: 'Main Room', xPct: 76, yPct: 52 },
      ],
    },
  ];
}

function getCompassLabel(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return labels[Math.round(norm / 45) % 8];
}

export function VirtualTourGallery({
  roomName,
  propertyName,
  roomPhotos,
  compact = true,
  onExpand,
  onCloseModal,
}: VirtualTourGalleryProps) {
  const scenes = useMemo(
    () => buildScenes(roomName, roomPhotos),
    [roomName, roomPhotos]
  );

  const [activeSceneId, setActiveSceneId] = useState(scenes[0].id);
  const [panDeg, setPanDeg] = useState(18);
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; startPan: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeSceneIndex = Math.max(
    0,
    scenes.findIndex((s) => s.id === activeSceneId)
  );
  const activeScene = scenes[activeSceneIndex];

  useEffect(() => {
    setActiveSceneId(scenes[0].id);
    setPanDeg(18);
    setZoom(1);
  }, [roomName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!autoRotate || dragging) return;
    const timer = window.setInterval(() => {
      setPanDeg((prev) => (prev + 0.35) % 360);
    }, 32);
    return () => window.clearInterval(timer);
  }, [autoRotate, dragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setAutoRotate(false);
    setDragging(true);
    dragStartRef.current = { x: e.clientX, startPan: panDeg };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const next = (dragStartRef.current.startPan - dx * 0.28 + 3600) % 360;
    setPanDeg(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    dragStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setAutoRotate(false);
      setPanDeg((prev) => (prev - 14 + 360) % 360);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setAutoRotate(false);
      setPanDeg((prev) => (prev + 14) % 360);
    }
  };

  const normalizedDeg = Math.round(((panDeg % 360) + 360) % 360);
  // Translate percentage across a 3× seamless mirrored panoramic strip
  const bgPosX = (panDeg / 360) * 100;

  const jumpScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    setPanDeg(18);
  };

  const stepScene = (delta: number) => {
    const nextIdx = (activeSceneIndex + delta + scenes.length) % scenes.length;
    jumpScene(scenes[nextIdx].id);
  };

  return (
    <div
      className={
        compact
          ? 'rounded-t-[20px] overflow-hidden bg-[#181716] text-white'
          : 'rounded-2xl overflow-hidden bg-[#181716] text-white shadow-2xl border border-white/10'
      }
    >
      {/* Top Viewer HUD Bar */}
      <div className="px-4 py-2.5 bg-[#111111] border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B7FFBF] text-[#111111] text-[10px] font-bold uppercase tracking-[0.1em] shrink-0">
            <Compass className="w-3 h-3" />
            360° View
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">
              {activeScene.label} · {propertyName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono tabular-nums text-white/85">
            {getCompassLabel(normalizedDeg)} · {normalizedDeg}°
          </span>
          {onExpand && (
            <button
              type="button"
              onClick={onExpand}
              aria-label="Open fullscreen 360 tour"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close 360 tour"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Panoramic Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-label={`Interactive 360 degree room view of ${activeScene.label}. Drag or press left and right arrow keys to look around.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={`relative w-full overflow-hidden select-none touch-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#B7FFBF] ${
          compact ? 'h-[260px] sm:h-[380px] lg:h-[420px]' : 'h-[320px] sm:h-[58vh] min-h-[340px]'
        } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {/* Seamless 360° Background Strip */}
        <div
          className="absolute inset-0 transition-transform duration-150 ease-out"
          style={{
            backgroundImage: `url(${activeScene.imageUrl})`,
            backgroundRepeat: 'repeat-x',
            backgroundSize: `${Math.round(180 * zoom)}% auto`,
            backgroundPosition: `${bgPosX}% 50%`,
            transform: `scale(${zoom > 1 ? 1.02 : 1})`,
          }}
        />

        {/* Subtle Edge Vignette for Depth */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.48)_100%)]"
        />

        {/* Interactive Hotspot Pins (shift gently with panorama pan) */}
        {activeScene.hotspots.map((spot) => {
          const offsetPct = (((spot.xPct - bgPosX * 0.65) % 100) + 100) % 100;
          const clampedX = Math.max(12, Math.min(88, offsetPct));
          return (
            <button
              key={spot.targetSceneId + spot.label}
              type="button"
              onClick={() => jumpScene(spot.targetSceneId)}
              style={{ left: `${clampedX}%`, top: `${spot.yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111111]/85 hover:bg-[#bb1e07] text-white border border-white/40 text-[11px] font-bold shadow-lg backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-[#B7FFBF] animate-pulse" aria-hidden="true" />
              {spot.label}
            </button>
          );
        })}

        {/* Drag Hint Pill */}
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-xs text-[10px] font-semibold text-white/90">
          <MoveHorizontal className="w-3.5 h-3.5 text-[#B7FFBF]" />
          Drag or swipe to look around
        </div>

        {/* Scene Prev/Next Floating Arrows */}
        <button
          type="button"
          onClick={() => stepScene(-1)}
          aria-label="Previous room zone"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#111111] shadow-md flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => stepScene(1)}
          aria-label="Next room zone"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#111111] shadow-md flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Bottom Control Dock */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <div className="bg-black/65 backdrop-blur-xs rounded-full px-3 py-1.5 text-[11px] text-white/90 truncate max-w-[260px] sm:max-w-sm">
            {activeScene.subtitle}
          </div>

          <div className="flex items-center gap-1.5 bg-black/65 backdrop-blur-xs rounded-full px-2 py-1">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              aria-label={autoRotate ? 'Pause auto rotate' : 'Start auto rotate'}
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(1))))}
              aria-label="Zoom out"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono tabular-nums text-white/85 px-0.5">
              {zoom.toFixed(1)}×
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
              aria-label="Zoom in"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPanDeg(18);
                setZoom(1);
                setAutoRotate(true);
              }}
              aria-label="Reset view"
              className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Room Thumbnail Filmstrip */}
      <div className="px-3 py-2.5 bg-[#111111] border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {scenes.map((scene) => {
          const active = scene.id === activeScene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => jumpScene(scene.id)}
              className={`shrink-0 flex items-center gap-2 pr-3 pl-1 py-1 rounded-full border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#B7FFBF] border-[#B7FFBF] text-[#111111]'
                  : 'bg-white/5 border-white/15 text-white/85 hover:bg-white/15'
              }`}
            >
              <img
                src={scene.imageUrl}
                alt=""
                className="w-7 h-7 rounded-full object-cover shrink-0"
              />
              <span className="text-[11px] font-bold whitespace-nowrap">{scene.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
