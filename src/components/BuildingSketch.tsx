import { useState } from 'react';
import { BUILDING_SKETCH_URLS } from '../data/properties';
import type { PropertyCode } from '../types';

interface BuildingSketchProps {
  code: PropertyCode;
  name: string;
}

/**
 * Architectural black-on-white elevation line-art matching the Basecamp location cards.
 * Uses the exact wp-content PNG sketch when available, with bespoke SVG silhouettes as fallback.
 */
export function BuildingSketch({ code, name }: BuildingSketchProps) {
  const remoteUrl = BUILDING_SKETCH_URLS[code];
  const [imgFailed, setImgFailed] = useState(false);

  if (remoteUrl && !imgFailed) {
    return (
      <img
        src={remoteUrl}
        alt={`${name} building illustration`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain object-bottom mix-blend-multiply"
      />
    );
  }

  return <FallbackArchitecturalSvg code={code} label={`${name} building illustration`} />;
}

function FallbackArchitecturalSvg({ code, label }: { code: PropertyCode; label: string }) {
  // Campus / multi-wing tech hubs
  if (['KLA2', 'NBO', 'LOS', 'ABJ', 'JNB', 'CMN', 'TLL', 'RTM', 'BCN', 'BOM', 'CGK', 'SGN', 'SEL', 'AUS', 'MDE'].includes(code)) {
    return (
      <svg viewBox="0 0 220 140" className="w-full h-full mix-blend-multiply" role="img" aria-label={label} fill="none" stroke="#13162A" strokeWidth="1.2">
        <path d="M18 106 L74 72 L120 90 L166 64 L204 82 L204 102 L152 126 L94 104 L46 124 L18 112 Z" fill="#fff" />
        <path d="M74 72 L74 92 M120 90 L120 112 M166 64 L166 86 M152 104 L152 126" />
        <path d="M24 102 L72 78 L118 96 L166 72 L198 86" strokeDasharray="3 3" opacity="0.65" />
        <path d="M40 94 L94 114 L152 88 M58 84 L112 104 L170 78" opacity="0.5" />
        <ellipse cx="106" cy="96" rx="22" ry="9" opacity="0.55" />
        <path d="M8 114 L212 114" strokeOpacity="0.35" />
      </svg>
    );
  }

  // Historic port / waterfront terraces
  if (['ZNZ', 'DAR', 'MBA', 'OPO', 'CMB', 'TPE', 'BKK'].includes(code)) {
    return (
      <svg viewBox="0 0 220 140" className="w-full h-full mix-blend-multiply" role="img" aria-label={label} fill="none" stroke="#13162A" strokeWidth="1.2">
        <rect x="14" y="64" width="192" height="48" fill="#fff" />
        <rect x="34" y="48" width="52" height="16" fill="#fff" />
        <rect x="134" y="42" width="44" height="22" fill="#fff" />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={24 + i * 13} y1="64" x2={24 + i * 13} y2="112" opacity="0.45" />
        ))}
        <line x1="14" y1="78" x2="206" y2="78" opacity="0.55" />
        <line x1="14" y1="92" x2="206" y2="92" opacity="0.55" />
        <path d="M6 112 L214 112" />
        <circle cx="96" cy="108" r="10" fill="#fff" strokeOpacity="0.6" />
        <circle cx="118" cy="108" r="12" fill="#fff" strokeOpacity="0.6" />
      </svg>
    );
  }

  // Tier 3 Flagship urban residences
  if (['CPT', 'CAI', 'DXB', 'LON', 'HAM', 'LIS', 'BLR', 'SIN', 'TYO', 'NYC', 'GRU'].includes(code)) {
    return (
      <svg viewBox="0 0 220 160" className="w-full h-full mix-blend-multiply" role="img" aria-label={label} fill="none" stroke="#13162A" strokeWidth="1.2">
        <rect x="84" y="18" width="58" height="122" fill="#fff" />
        <rect x="28" y="96" width="56" height="44" fill="#fff" />
        <rect x="142" y="106" width="48" height="34" fill="#fff" />
        {Array.from({ length: 10 }).map((_, r) => (
          <line key={`r-${r}`} x1="84" y1={30 + r * 11} x2="142" y2={30 + r * 11} opacity="0.55" />
        ))}
        {Array.from({ length: 5 }).map((_, c) => (
          <line key={`c-${c}`} x1={94 + c * 10} y1="18" x2={94 + c * 10} y2="140" opacity="0.45" />
        ))}
        {Array.from({ length: 4 }).map((_, r) => (
          <line key={`lr-${r}`} x1="28" y1={108 + r * 9} x2="84" y2={108 + r * 9} opacity="0.45" />
        ))}
        <path d="M8 140 L212 140" />
      </svg>
    );
  }

  if (['KGL', 'ACC', 'DKR', 'ABV', 'AMM'].includes(code)) {
    return (
      <svg viewBox="0 0 220 150" className="w-full h-full mix-blend-multiply" role="img" aria-label={label} fill="none" stroke="#13162A" strokeWidth="1.2">
        <rect x="30" y="34" width="128" height="96" fill="#fff" />
        <rect x="158" y="64" width="38" height="66" fill="#fff" />
        {Array.from({ length: 7 }).map((_, r) => (
          <line key={`mr-${r}`} x1="30" y1={48 + r * 12} x2="158" y2={48 + r * 12} opacity="0.55" />
        ))}
        {Array.from({ length: 10 }).map((_, c) => (
          <line key={`mc-${c}`} x1={42 + c * 12} y1="34" x2={42 + c * 12} y2="130" opacity="0.4" />
        ))}
        <rect x="64" y="106" width="30" height="24" fill="#fff" />
        <path d="M8 130 L212 130" />
      </svg>
    );
  }

  // Tier 1 Outpost villa elevation (Kampala, Bamako, Ouagadougou, Kinshasa, Lusaka)
  return (
    <svg viewBox="0 0 220 150" className="w-full h-full mix-blend-multiply" role="img" aria-label={label} fill="none" stroke="#201F1F" strokeWidth="1.2">
      <path d="M18 118 L72 90 L132 108 L194 82 L206 118 Z" fill="#EFEEEA" strokeOpacity="0.3" />
      <path d="M68 58 L142 36 L142 102 L68 122 Z" fill="#fff" />
      <path d="M142 36 L184 52 L184 114 L142 102 Z" fill="#F6F5F1" />
      <path d="M40 72 L68 58 L68 122 L40 112 Z" fill="#fff" />
      {Array.from({ length: 5 }).map((_, r) => (
        <path key={`wr-${r}`} d={`M68 ${72 + r * 11} L142 ${50 + r * 11}`} opacity="0.5" />
      ))}
      <path d="M10 124 L210 124" />
      <circle cx="52" cy="118" r="7" fill="#fff" strokeOpacity="0.6" />
      <circle cx="176" cy="118" r="9" fill="#fff" strokeOpacity="0.6" />
    </svg>
  );
}
