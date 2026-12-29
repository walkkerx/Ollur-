import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight, MapPin, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { CORRIDOR_META } from '../data/properties';
import { PROPERTY_COORDS } from '../data/locationDetails';
import { useLocale } from '../contexts/LocaleContext';
import type { CountryFilter, Property } from '../types';

interface GlobalRouteMapProps {
  properties: Property[];
  activeRegion: CountryFilter;
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
}

const VIEW_W = 1040;
const VIEW_H = 510;

// Connected maritime/trade-route pairs forming the modern Hanseatic-inspired league
const ROUTE_ARCS: Array<[string, string]> = [
  ['NYC', 'LON'],
  ['LON', 'RTM'],
  ['RTM', 'HAM'],
  ['HAM', 'TLL'],
  ['LON', 'LIS'],
  ['LIS', 'OPO'],
  ['LIS', 'BCN'],
  ['LIS', 'CMN'],
  ['CMN', 'DKR'],
  ['DKR', 'ABJ'],
  ['ABJ', 'ACC'],
  ['ACC', 'LOS'],
  ['LOS', 'ABV'],
  ['LOS', 'FIH'],
  ['CMN', 'CAI'],
  ['CAI', 'AMM'],
  ['AMM', 'DXB'],
  ['CAI', 'KLA'],
  ['KLA', 'NBO'],
  ['NBO', 'KGL'],
  ['NBO', 'MBA'],
  ['MBA', 'DAR'],
  ['DAR', 'ZNZ'],
  ['DAR', 'LUN'],
  ['LUN', 'JNB'],
  ['JNB', 'CPT'],
  ['DXB', 'BOM'],
  ['BOM', 'BLR'],
  ['BLR', 'CMB'],
  ['CMB', 'SIN'],
  ['SIN', 'CGK'],
  ['SIN', 'SGN'],
  ['SGN', 'BKK'],
  ['SIN', 'TPE'],
  ['TPE', 'SEL'],
  ['SEL', 'TYO'],
  ['NYC', 'AUS'],
  ['AUS', 'MDE'],
  ['MDE', 'GRU'],
  ['GRU', 'LIS'],
];

// Slight visual offsets for co-located outposts in the same country so every pin is clickable
const PIN_OFFSET: Record<string, [number, number]> = {
  KLA: [-5, -4],
  KLA2: [6, 4],
  DAR: [-4, 5],
  ZNZ: [7, -4],
  LOS: [-5, 3],
  ABV: [5, -4],
  LIS: [-4, 4],
  OPO: [4, -5],
  BOM: [-5, -3],
  BLR: [5, 4],
};

export function GlobalRouteMap({
  properties,
  activeRegion,
  onSelectProperty,
  onQuickBook,
}: GlobalRouteMapProps) {
  const { formatFromUsd, t } = useLocale();
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const { landPath, projection, graticule } = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 18],
        [VIEW_W - 16, VIEW_H - 18],
      ],
      { type: 'Sphere' }
    );
    const pathGen = geoPath(proj);
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const countries = feature(topo, topo.objects.countries);
    // Filter out Antarctica (id '010') for a tighter, cleaner editorial crop
    const filteredFeatures = {
      ...countries,
      features: countries.features.filter((f) => String(f.id) !== '010'),
    };
    const pathStr = pathGen(filteredFeatures) || '';
    const sphereStr = pathGen({ type: 'Sphere' }) || '';
    return { landPath: pathStr, projection: proj, graticule: sphereStr };
  }, []);

  const projectedPoints = useMemo(() => {
    const map = new Map<string, { x: number; y: number; prop: Property }>();
    for (const prop of properties) {
      const coord = PROPERTY_COORDS[prop.code];
      if (!coord) continue;
      const pt = projection([coord.lon, coord.lat]);
      if (!pt) continue;
      const [dx, dy] = PIN_OFFSET[prop.code] || [0, 0];
      map.set(prop.code, { x: pt[0] + dx, y: pt[1] + dy, prop });
    }
    return map;
  }, [properties, projection]);

  const multiOutpostCountries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of properties) {
      counts.set(p.countryName, (counts.get(p.countryName) || 0) + 1);
    }
    return counts;
  }, [properties]);

  const selectedProp = useMemo(
    () => (selectedCode ? properties.find((p) => p.code === selectedCode) || null : null),
    [selectedCode, properties]
  );

  const hoveredProp = useMemo(
    () => (hoveredCode ? properties.find((p) => p.code === hoveredCode) || null : null),
    [hoveredCode, properties]
  );

  const activeRoutes = useMemo(() => {
    const lines: Array<{ d: string; color: string; key: string }> = [];
    for (const [a, b] of ROUTE_ARCS) {
      const pa = projectedPoints.get(a);
      const pb = projectedPoints.get(b);
      if (!pa || !pb) continue;
      const mx = (pa.x + pb.x) / 2;
      const my = (pa.y + pb.y) / 2 - Math.min(48, Math.hypot(pb.x - pa.x, pb.y - pa.y) * 0.16);
      lines.push({
        key: `${a}-${b}`,
        d: `M ${pa.x.toFixed(1)} ${pa.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${pb.x.toFixed(1)} ${pb.y.toFixed(1)}`,
        color: pa.prop.corridorColor,
      });
    }
    return lines;
  }, [projectedPoints]);

  const handleZoomIn = () => setZoom((z) => Math.min(2.8, Number((z + 0.45).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.45).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedCode(null);
  };

  const focusOnPoint = (code: string) => {
    setSelectedCode(code);
    const pt = projectedPoints.get(code);
    if (!pt) return;
    if (zoom < 1.6) {
      const targetZoom = 1.8;
      setZoom(targetZoom);
      setPan({
        x: (VIEW_W / 2 - pt.x) * 0.48,
        y: (VIEW_H / 2 - pt.y) * 0.48,
      });
    }
  };

  const visibleRegions = useMemo(
    () =>
      activeRegion === 'All'
        ? CORRIDOR_META
        : CORRIDOR_META.filter((c) => c.id === activeRegion),
    [activeRegion]
  );

  return (
    <div className="relative rounded-2xl bg-[#E9FFED] border border-[#111111]/12 overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.06)]">
      {/* Top Map Controls */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-[#111111]/10 rounded-full px-3 py-1.5 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#0aa3a9]" aria-hidden="true" />
          <span className="text-[11px] font-bold text-[#111111] tabular-nums">
            {properties.length} {t('loc_outposts_count')}
          </span>
          {activeRegion !== 'All' && (
            <span className="text-[11px] text-[#57534E]">· {activeRegion}</span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-[#111111]/10 rounded-full p-1 shadow-sm">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={handleZoomOut}
            className="w-7 h-7 rounded-full hover:bg-[#F6F5F1] flex items-center justify-center text-[#111111] cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={handleZoomIn}
            className="w-7 h-7 rounded-full hover:bg-[#F6F5F1] flex items-center justify-center text-[#111111] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Reset map view"
            onClick={handleReset}
            className="w-7 h-7 rounded-full hover:bg-[#F6F5F1] flex items-center justify-center text-[#111111] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG World Map */}
      <div className="w-full aspect-[16/8.8] sm:aspect-[16/7.6] min-h-[300px] max-h-[540px] relative">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-full block select-none"
          role="img"
          aria-label="Interactive global map of Ollur outposts"
        >
          <g
            transform={`translate(${VIEW_W / 2 + pan.x}, ${VIEW_H / 2 + pan.y}) scale(${zoom}) translate(${-VIEW_W / 2}, ${-VIEW_H / 2})`}
            style={{ transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          >
            {/* Ocean Sphere */}
            <path d={graticule} fill="#DFFAE5" stroke="#111111" strokeOpacity="0.06" strokeWidth="0.8" />

            {/* Continents */}
            <path
              d={landPath}
              fill="#FFFFFF"
              stroke="#111111"
              strokeOpacity="0.18"
              strokeWidth="0.65"
            />

            {/* Trade-route connecting arcs */}
            {activeRoutes.map((route) => (
              <path
                key={route.key}
                d={route.d}
                fill="none"
                stroke={route.color}
                strokeOpacity="0.42"
                strokeWidth="1.25"
                strokeDasharray="3.5 3"
              />
            ))}

            {/* Outpost Pins */}
            {Array.from(projectedPoints.values()).map(({ x, y, prop }) => {
              const isSelected = selectedCode === prop.code;
              const isHovered = hoveredCode === prop.code;
              const isMulti = (multiOutpostCountries.get(prop.countryName) || 0) > 1;
              const r = isSelected ? 7.5 : isHovered ? 6.5 : 5;

              return (
                <g
                  key={prop.code}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredCode(prop.code)}
                  onMouseLeave={() => setHoveredCode((c) => (c === prop.code ? null : c))}
                  onClick={() => focusOnPoint(prop.code)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${prop.name}, ${prop.countryName}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      focusOnPoint(prop.code);
                    }
                  }}
                >
                  {(isSelected || isHovered) && (
                    <circle
                      r={r + 5}
                      fill={prop.corridorColor}
                      fillOpacity="0.22"
                    />
                  )}
                  <circle
                    r={r}
                    fill={isSelected ? '#111111' : prop.corridorColor}
                    stroke="#FFFFFF"
                    strokeWidth={isMulti ? 2 : 1.5}
                  />
                  {(isHovered || isSelected) && (
                    <g transform="translate(0, -14)">
                      <rect
                        x={-Math.max(46, prop.city.length * 3.8 + 14)}
                        y={-15}
                        width={Math.max(92, prop.city.length * 7.6 + 28)}
                        height={20}
                        rx={10}
                        fill="#111111"
                      />
                      <text
                        textAnchor="middle"
                        y={-2}
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="sans-serif"
                      >
                        {prop.name}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating Preview Card on sm+ */}
        {selectedProp && (
          <div className="hidden sm:block sm:absolute bottom-3 left-3 sm:w-[330px] z-20 bg-white rounded-2xl border border-[#111111]/12 shadow-xl p-4 space-y-3 animate-panel-swap">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.12em] flex items-center gap-1.5"
                  style={{ color: selectedProp.corridorColor }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: selectedProp.corridorColor }}
                  />
                  {selectedProp.countryName}
                  {(multiOutpostCountries.get(selectedProp.countryName) || 0) > 1 && (
                    <span className="text-[#57534E]">
                      · {multiOutpostCountries.get(selectedProp.countryName)} in country
                    </span>
                  )}
                </p>
                <h3 className="font-display text-lg font-bold text-[#111111] leading-tight mt-0.5 truncate">
                  {selectedProp.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setSelectedCode(null)}
                className="p-1 rounded-full hover:bg-[#F6F5F1] text-[#57534E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed line-clamp-2">
              {selectedProp.tagline}
            </p>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#EFEEEA] tabular-nums">
              <span className="text-[#57534E]">
                {t('loc_pods_from')}{' '}
                <strong className="text-[#111111]">
                  {formatFromUsd(selectedProp.startingMonthly || 40)}/{t('loc_mo')}
                </strong>
              </span>
              <span className="text-[#57534E]">
                {t('loc_pass')}{' '}
                <strong className="text-[#077b80]">
                  {formatFromUsd(selectedProp.startingDailyPass || 2.5)}/{t('loc_day')}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectProperty(selectedProp)}
                className="flex-1 py-2 px-3 rounded-full bg-[#111111] hover:bg-[#2D2D2D] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                View outpost
              </button>
              <button
                type="button"
                onClick={() => onQuickBook(selectedProp)}
                className="flex-1 py-2 px-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {t('stays_book')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Lightweight Hover Hint when no pin is selected */}
        {!selectedProp && hoveredProp && (
          <div className="hidden sm:flex absolute bottom-3 left-3 z-10 items-center gap-2 bg-white/95 rounded-full px-3.5 py-1.5 border border-[#111111]/10 shadow-sm text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: hoveredProp.corridorColor }}
            />
            <strong className="text-[#111111]">{hoveredProp.name}</strong>
            <span className="text-[#57534E]">
              · {hoveredProp.countryName} · {formatFromUsd(hoveredProp.startingMonthly || 40)}/{t('loc_mo')}
            </span>
          </div>
        )}
      </div>

      {/* Mobile Selected Preview Card rendered below map so pins stay tappable */}
      {selectedProp && (
        <div className="sm:hidden border-t border-[#111111]/10 bg-white p-4 space-y-3 animate-panel-swap">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.12em] flex items-center gap-1.5"
                style={{ color: selectedProp.corridorColor }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: selectedProp.corridorColor }}
                />
                {selectedProp.countryName}
              </p>
              <h3 className="font-display text-lg font-bold text-[#111111] leading-tight mt-0.5 truncate">
                {selectedProp.name}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setSelectedCode(null)}
              className="p-1.5 rounded-full hover:bg-[#F6F5F1] text-[#57534E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#57534E] leading-relaxed">{selectedProp.tagline}</p>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#EFEEEA] tabular-nums">
            <span className="text-[#57534E]">
              {t('loc_pods_from')}{' '}
              <strong className="text-[#111111]">
                {formatFromUsd(selectedProp.startingMonthly || 40)}/{t('loc_mo')}
              </strong>
            </span>
            <span className="text-[#57534E]">
              {t('loc_pass')}{' '}
              <strong className="text-[#077b80]">
                {formatFromUsd(selectedProp.startingDailyPass || 2.5)}/{t('loc_day')}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectProperty(selectedProp)}
              className="flex-1 py-2.5 px-3 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              View outpost
            </button>
            <button
              type="button"
              onClick={() => onQuickBook(selectedProp)}
              className="flex-1 py-2.5 px-3 rounded-full bg-[#bb1e07] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {t('stays_book')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Region Legend */}
      <div className="bg-white/90 border-t border-[#111111]/10 px-4 py-2.5 flex items-center gap-x-4 gap-y-1.5 overflow-x-auto no-scrollbar text-[10px] font-bold uppercase tracking-[0.06em] text-[#57534E]">
        {visibleRegions.map((r) => (
          <span key={r.id} className="inline-flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
            <span className="text-[#111111]">{r.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
