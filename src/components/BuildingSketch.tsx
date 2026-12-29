import { useState, type ReactNode } from 'react';
import { BUILDING_SKETCH_URLS } from '../data/properties';
import type { PropertyCode } from '../types';

interface BuildingSketchProps {
  code: PropertyCode;
  name: string;
}

/**
 * Editorial black-ink line-art emblems symbolic of each Ollur city/country.
 * Each of the 43 locations renders a bespoke landmark or cultural silhouette
 * on a unified 220×140 canvas with rounded ink strokes and zero opaque boxes,
 * so drawings sit cleanly on both white and mint cards.
 */
export function BuildingSketch({ code, name }: BuildingSketchProps) {
  const remoteUrl = BUILDING_SKETCH_URLS[code];
  const [imgFailed, setImgFailed] = useState(false);

  if (remoteUrl && !imgFailed) {
    return (
      <img
        src={remoteUrl}
        alt={`${name} city symbol illustration`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain object-bottom mix-blend-multiply"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 220 140"
      className="w-full h-full mix-blend-multiply"
      role="img"
      aria-label={`${name} symbolic city illustration`}
      fill="none"
      stroke="#13162A"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {renderCitySymbol(code)}
    </svg>
  );
}

const BaseLine = ({ y = 120, dashed = false }: { y?: number; dashed?: boolean }) => (
  <path
    d={`M22 ${y} H198`}
    strokeOpacity="0.32"
    strokeDasharray={dashed ? '3 4' : undefined}
  />
);

const Waves = ({ y = 114 }: { y?: number }) => (
  <g strokeOpacity="0.48" strokeWidth="1.2">
    <path d={`M28 ${y} Q44 ${y - 5} 60 ${y} T92 ${y} T124 ${y} T156 ${y} T188 ${y}`} />
    <path d={`M44 ${y + 7} Q60 ${y + 3} 76 ${y + 7} T108 ${y + 7} T140 ${y + 7} T172 ${y + 7}`} />
  </g>
);

function renderCitySymbol(code: PropertyCode): ReactNode {
  switch (code) {
    /* ─── EAST AFRICA ─────────────────────────────────────────── */
    case 'KLA': // Kampala Kikoni — Makerere Main Building tower & rolling green hills
      return (
        <>
          <path d="M24 120 Q60 92 100 104 Q148 86 196 120" strokeOpacity="0.35" />
          <path d="M46 120 V86 H174 V120" />
          <path d="M38 86 L62 72 H158 L182 86" />
          <path d="M90 120 V52 H130 V120" />
          <path d="M84 52 L110 26 L136 52 Z" fill="#13162A" fillOpacity="0.06" />
          <circle cx="110" cy="64" r="6" />
          <path d="M110 61 V64 H112.5" strokeWidth="1.1" />
          <path d="M102 120 V98 A8 8 0 0 1 118 98 V120" />
          {[56, 70, 146, 160].map((x) => (
            <rect key={x} x={x} y="96" width="8" height="12" rx="1" strokeOpacity="0.7" />
          ))}
          <BaseLine />
        </>
      );

    case 'KLA2': // Kampala Kololo — Uganda Crested Crane & Seven Hills
      return (
        <>
          <path d="M24 118 Q62 94 106 108 Q154 88 196 118" strokeOpacity="0.32" />
          {/* Graceful crane body, neck & crest */}
          <path d="M96 86 Q116 74 134 86 Q130 98 106 96 Z" fill="#13162A" fillOpacity="0.06" />
          <path d="M108 86 Q120 76 130 85" strokeOpacity="0.6" />
          <path d="M98 83 Q92 64 96 48 Q98 41 104 42 Q108 44 106 49 Q100 54 104 80" />
          <path d="M106 45 L114 47" />
          {/* Golden-crown fan rays */}
          <g stroke="#0aa3a9" strokeWidth="1.15">
            <path d="M97 41 L92 31" />
            <path d="M99 40 L97 29" />
            <path d="M101 40 L102 28" />
            <path d="M103 41 L107 30" />
            <path d="M105 42 L111 33" />
          </g>
          {/* Long legs */}
          <path d="M114 96 L112 120 M122 96 L126 112 L121 120" />
          <path d="M106 120 H117 M117 120 H128" strokeOpacity="0.5" />
          <circle cx="158" cy="40" r="10" strokeOpacity="0.3" />
          <BaseLine />
        </>
      );

    case 'NBO': // Nairobi Kilimani — KICC cylindrical lotus tower & acacia tree
      return (
        <>
          {/* KICC tower */}
          <rect x="78" y="28" width="26" height="92" fill="#13162A" fillOpacity="0.05" />
          <path d="M74 28 H108" />
          <path d="M84 20 H98 V28 H84 Z" />
          <path d="M91 12 V20" />
          {[40, 52, 64, 76, 88, 100].map((y) => (
            <path key={y} d={`M78 ${y} H104`} strokeOpacity="0.4" />
          ))}
          {/* Iconic lotus amphitheatre base */}
          <path d="M52 120 L62 96 H120 L130 120" fill="#13162A" fillOpacity="0.04" />
          <path d="M56 106 H126" strokeOpacity="0.45" />
          {/* Umbrella acacia tree */}
          <path d="M158 120 V82 M158 92 L146 78 M158 90 L170 76" />
          <path d="M134 78 Q144 68 158 70 Q174 68 184 78 Q166 76 134 78 Z" fill="#13162A" fillOpacity="0.07" />
          <circle cx="48" cy="44" r="9" strokeOpacity="0.3" />
          <BaseLine />
        </>
      );

    case 'MBA': // Mombasa Nyali — Swahili dhow sail & Fort Jesus coastal arches
      return (
        <>
          <path d="M28 96 V64 H92 V96" />
          <path d="M28 64 L36 58 H44 L50 64 H58 L64 58 H72 L78 64 H86 L92 64" />
          <path d="M44 96 V80 A7 7 0 0 1 58 80 V96" />
          <path d="M68 96 V80 A7 7 0 0 1 82 80 V96" />
          {/* Lateen dhow */}
          <path d="M116 98 H178 L166 110 H126 Z" fill="#13162A" fillOpacity="0.07" />
          <path d="M148 98 V40" />
          <path d="M148 40 Q180 62 174 92 L124 88 Z" fill="#0aa3a9" fillOpacity="0.08" />
          <Waves y={114} />
        </>
      );

    case 'KGL': // Kigali Kimironko — Kigali Convention Centre translucent dome & terraced hills
      return (
        <>
          <path d="M20 120 Q56 96 98 112 Q152 84 200 120" strokeOpacity="0.3" />
          <path d="M62 114 C62 66 84 36 110 36 C136 36 158 66 158 114 Z" fill="#13162A" fillOpacity="0.05" />
          <path d="M74 114 C74 74 90 48 110 48 C130 48 146 74 146 114" strokeOpacity="0.55" />
          <path d="M88 114 C88 82 98 60 110 60 C122 60 132 82 132 114" strokeOpacity="0.45" />
          <path d="M68 92 H152 M74 74 H146 M86 56 H134" strokeOpacity="0.4" />
          <path d="M110 26 V36" />
          <path d="M44 114 H176" />
          <path d="M158 114 H186 V96 H158 Z" strokeOpacity="0.6" />
          <BaseLine />
        </>
      );

    case 'DAR': // Dar es Salaam Mikocheni — Indian Ocean harbour palm, lighthouse & dhow
      return (
        <>
          {/* Curved coconut palm */}
          <path d="M58 114 Q48 76 62 46" strokeWidth="1.8" />
          <path d="M62 46 Q42 36 30 48 M62 46 Q48 26 60 22 M62 46 Q78 26 88 38 M62 46 Q82 44 92 56 M62 46 Q52 54 44 64" />
          {/* Harbour lighthouse */}
          <path d="M116 108 L122 54 H134 L140 108 Z" fill="#13162A" fillOpacity="0.06" />
          <path d="M119 72 H137 M117 90 H139" strokeOpacity="0.5" />
          <path d="M120 54 H136 L128 40 Z" />
          <path d="M138 46 L154 40 M139 50 L156 50" stroke="#0aa3a9" strokeWidth="1.15" />
          {/* Distant dhow */}
          <path d="M162 104 H192 L185 110 H167 Z" />
          <path d="M177 104 L188 74 L164 98 Z" fill="#13162A" fillOpacity="0.05" />
          <Waves y={116} />
        </>
      );

    case 'ZNZ': // Zanzibar Stone Town — Ornate carved arched door & spice-island dhow
      return (
        <>
          {/* Carved Zanzibari double door */}
          <path d="M72 118 V62 A38 38 0 0 1 148 62 V118 Z" fill="#13162A" fillOpacity="0.04" />
          <path d="M84 118 V66 A26 26 0 0 1 136 66 V118" />
          <path d="M110 40 V118" />
          {/* Brass stud grid */}
          {[58, 72, 86, 100].map((y) => (
            <g key={y} strokeOpacity="0.65">
              <circle cx="95" cy={y} r="1.3" fill="#13162A" />
              <circle cx="102" cy={y} r="1.3" fill="#13162A" />
              <circle cx="118" cy={y} r="1.3" fill="#13162A" />
              <circle cx="125" cy={y} r="1.3" fill="#13162A" />
            </g>
          ))}
          {/* Floral fan carving above lintel */}
          <path d="M96 48 Q110 34 124 48" stroke="#0aa3a9" />
          <path d="M110 34 V24" />
          <circle cx="110" cy="21" r="2.5" />
          <path d="M52 118 H168" />
          <Waves y={124} />
        </>
      );

    /* ─── WEST & CENTRAL AFRICA ───────────────────────────────── */
    case 'LOS': // Lagos Yaba — Lekki-Ikoyi cable-stayed bridge
      return (
        <>
          {/* Leaning signature pylon */}
          <path d="M96 106 L112 22 L120 22 L106 106" fill="#13162A" fillOpacity="0.07" />
          {/* Fanning suspension cables */}
          <g strokeOpacity="0.6" strokeWidth="1.05">
            <path d="M112 28 L38 96" />
            <path d="M111 40 L56 96" />
            <path d="M109 52 L74 96" />
            <path d="M107 64 L88 96" />
            <path d="M118 28 L186 96" />
            <path d="M117 42 L166 96" />
            <path d="M115 56 L146 96" />
            <path d="M112 70 L128 96" />
          </g>
          {/* Bridge deck */}
          <path d="M22 96 H198" strokeWidth="2.1" />
          <path d="M22 100 H198" strokeOpacity="0.4" />
          <path d="M54 100 V112 M168 100 V112" />
          <Waves y={116} />
        </>
      );

    case 'ABV': // Abuja Wuse — Zuma Rock monolith & rising sun
      return (
        <>
          <circle cx="110" cy="56" r="32" stroke="#0aa3a9" strokeOpacity="0.35" strokeDasharray="3 4" />
          {/* Massive rounded Zuma Rock */}
          <path
            d="M34 120 Q42 84 62 56 Q80 34 114 36 Q146 38 164 62 Q178 86 188 120 Z"
            fill="#13162A"
            fillOpacity="0.06"
          />
          {/* Natural rock face striations */}
          <path d="M74 118 Q76 82 90 56" strokeOpacity="0.42" />
          <path d="M108 118 Q112 80 120 50" strokeOpacity="0.42" />
          <path d="M138 118 Q144 88 152 68" strokeOpacity="0.42" />
          <path d="M62 78 Q88 70 102 74" strokeOpacity="0.3" />
          <path d="M126 88 Q146 84 162 90" strokeOpacity="0.3" />
          <BaseLine />
        </>
      );

    case 'ACC': // Accra Osu — Black Star Gate (Independence Arch)
      return (
        <>
          <rect x="34" y="64" width="152" height="14" fill="#13162A" fillOpacity="0.05" />
          <rect x="52" y="50" width="116" height="14" fill="#13162A" fillOpacity="0.04" />
          {/* Piers & central arch */}
          <path d="M44 120 V78 H84 V120" />
          <path d="M136 120 V78 H176 V120" />
          <path d="M84 120 V96 A26 26 0 0 1 136 96 V120" />
          {/* Five-point Black Star */}
          <path
            d="M110 22 L113.5 32.5 L124.5 32.5 L115.5 39 L119 49.5 L110 43 L101 49.5 L104.5 39 L95.5 32.5 L106.5 32.5 Z"
            fill="#13162A"
            fillOpacity="0.82"
          />
          <path d="M58 88 H70 M150 88 H162" strokeOpacity="0.5" />
          <BaseLine />
        </>
      );

    case 'ABJ': // Abidjan Cocody — St. Paul's Cathedral sweeping sail over the lagoon
      return (
        <>
          {/* Sweeping concrete cross & sail */}
          <path d="M72 110 L86 24 L118 46 L170 110 Z" fill="#13162A" fillOpacity="0.05" />
          <path d="M86 24 L86 110" />
          <path d="M76 38 H96" strokeWidth="1.6" />
          <path d="M92 38 Q126 68 134 110" stroke="#0aa3a9" strokeOpacity="0.7" />
          <path d="M92 56 Q116 80 120 110" strokeOpacity="0.5" />
          {/* Skyline hints */}
          <rect x="34" y="82" width="18" height="28" strokeOpacity="0.45" />
          <rect x="54" y="68" width="14" height="42" strokeOpacity="0.45" />
          <Waves y={116} />
        </>
      );

    case 'DKR': // Dakar Almadies — Atlantic lighthouse & painted pirogue canoe
      return (
        <>
          {/* Cliff & Almadies lighthouse */}
          <path d="M24 112 Q52 84 86 92 L96 112" strokeOpacity="0.45" />
          <path d="M54 90 L60 40 H72 L78 90 Z" fill="#13162A" fillOpacity="0.06" />
          <path d="M52 40 H80 L76 30 H56 Z" />
          <path d="M60 30 Q66 20 72 30" />
          <path d="M82 35 L104 28 M84 40 L108 42" stroke="#0aa3a9" strokeWidth="1.15" />
          {/* Senegalese pirogue */}
          <path d="M114 98 Q148 112 186 92 L176 106 Q148 118 122 106 Z" fill="#13162A" fillOpacity="0.08" />
          <path d="M150 100 V54" />
          <path d="M150 56 L178 92 L134 94 Z" fill="#0aa3a9" fillOpacity="0.08" />
          <Waves y={116} />
        </>
      );

    case 'FIH': // Kinshasa Gombe — Tour de l'Échangeur spire & Congo River
      return (
        <>
          {/* Concrete star-ring spire tower */}
          <path d="M98 110 L106 32 L114 32 L122 110" fill="#13162A" fillOpacity="0.06" />
          <ellipse cx="110" cy="48" rx="18" ry="4.5" fill="#13162A" fillOpacity="0.05" />
          <path d="M110 18 V32" />
          <path d="M90 110 L98 92 M130 110 L122 92" />
          <path d="M80 110 H140" />
          {/* Congo River banks & palms */}
          <path d="M44 110 Q40 90 48 74 M48 74 L36 72 M48 74 L44 62 M48 74 L60 70" strokeOpacity="0.55" />
          <path d="M174 110 Q178 90 170 76 M170 76 L158 74 M170 76 L172 64 M170 76 L182 72" strokeOpacity="0.55" />
          <Waves y={118} />
        </>
      );

    /* ─── SOUTHERN AFRICA & SAHEL ─────────────────────────────── */
    case 'CPT': // Cape Town Observatory — Table Mountain flat plateau & cableway
      return (
        <>
          {/* Unmistakable Table Mountain plateau */}
          <path
            d="M18 116 L46 72 L66 64 H152 L170 76 L202 116"
            fill="#13162A"
            fillOpacity="0.06"
          />
          {/* Vertical cliff ridges */}
          <path d="M74 64 L78 94 M96 64 L92 102 M122 64 L126 98 M142 64 L148 92" strokeOpacity="0.38" />
          {/* Cableway diagonal + gondola */}
          <path d="M62 66 L32 102" stroke="#0aa3a9" strokeWidth="1.15" />
          <rect x="43" y="80" width="7" height="5" rx="1" fill="#13162A" />
          {/* Soft tablecloth cloud wisps */}
          <path d="M84 56 Q96 49 108 55 Q122 48 136 55 Q148 52 156 58" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    case 'JNB': // Johannesburg Braamfontein — Nelson Mandela Bridge harp pylon
      return (
        <>
          <path d="M52 112 V32 M168 112 V32" strokeWidth="1.8" />
          <path d="M52 38 L108 92 M52 54 L94 92 M52 70 L80 92" strokeOpacity="0.55" strokeWidth="1.1" />
          <path d="M168 38 L112 92 M168 54 L126 92 M168 70 L140 92" strokeOpacity="0.55" strokeWidth="1.1" />
          <path d="M24 92 H196" strokeWidth="2" />
          {/* Hillbrow skyline accent */}
          <path d="M98 92 V56 H112 V92" strokeOpacity="0.42" />
          <path d="M105 40 V56" strokeOpacity="0.42" />
          <circle cx="105" cy="50" r="5" strokeOpacity="0.42" />
          <BaseLine y={114} />
        </>
      );

    case 'LUN': // Lusaka Kabulonga — Mighty baobab & Victoria Falls mist arcs
      return (
        <>
          {/* Wide sculpted baobab trunk */}
          <path d="M96 118 Q94 90 98 68 Q82 60 66 56 M98 68 Q88 52 80 42 M124 118 Q126 90 122 68 Q138 60 156 54 M122 68 Q132 50 142 40 M110 68 V42" strokeWidth="1.65" />
          <path d="M92 118 Q110 112 128 118" fill="#13162A" fillOpacity="0.06" />
          {/* Delicate leafy crown tufts */}
          <path d="M56 58 Q66 44 82 48 Q94 34 112 38 Q128 32 144 44 Q158 44 166 56" strokeOpacity="0.55" />
          {/* Falling water mist arcs */}
          <path d="M36 92 Q48 80 62 92" stroke="#0aa3a9" strokeOpacity="0.45" />
          <path d="M158 92 Q170 80 184 92" stroke="#0aa3a9" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    case 'BKO': // Bamako ACI 2000 — Sudano-Sahelian adobe tower with wooden toron beams
      return (
        <>
          {/* Tapered mud-brick sanctuary facade */}
          <path d="M56 120 L64 56 H156 L164 120 Z" fill="#13162A" fillOpacity="0.05" />
          {/* Three iconic spires */}
          <path d="M72 56 L78 30 L84 56" />
          <path d="M100 56 L110 20 L120 56" />
          <path d="M136 56 L142 30 L148 56" />
          {/* Timber toron projecting pegs */}
          {[68, 82, 96].map((y) => (
            <g key={y} strokeOpacity="0.7">
              <path d={`M72 ${y} H78 M92 ${y} H98 M122 ${y} H128 M142 ${y} H148`} />
            </g>
          ))}
          <path d="M102 120 V92 A8 8 0 0 1 118 92 V120" />
          <circle cx="110" cy="18" r="2.2" />
          <BaseLine />
        </>
      );

    case 'OUA': // Ouagadougou Ouaga 2000 — Geometric Mossi courtyard arches & Sahel sun
      return (
        <>
          <circle cx="110" cy="52" r="18" stroke="#0aa3a9" strokeOpacity="0.45" />
          <path d="M84 52 H72 M136 52 H148 M110 26 V16 M91 33 L83 25 M129 33 L137 25" strokeOpacity="0.35" />
          {/* Stepped geometric mud-brick arches */}
          <path d="M36 120 V76 H184 V120" fill="#13162A" fillOpacity="0.04" />
          <path d="M52 120 V94 A14 14 0 0 1 80 94 V120" />
          <path d="M96 120 V90 A14 14 0 0 1 124 90 V120" />
          <path d="M140 120 V94 A14 14 0 0 1 168 94 V120" />
          {/* Diamond decorative frieze */}
          <path d="M44 82 L50 76 L56 82 L62 76 L68 82" strokeOpacity="0.45" />
          <path d="M152 82 L158 76 L164 82 L170 76 L176 82" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    /* ─── NORTH AFRICA & MIDDLE EAST ──────────────────────────── */
    case 'CAI': // Cairo Maadi — Great Pyramids of Giza & Nile felucca sail
      return (
        <>
          {/* Large Khufu Pyramid */}
          <path d="M46 112 L106 32 L166 112 Z" fill="#13162A" fillOpacity="0.05" />
          <path d="M106 32 L120 112" strokeOpacity="0.45" />
          {/* Smaller Khafre Pyramid */}
          <path d="M126 112 L166 56 L202 112 Z" fill="#13162A" fillOpacity="0.03" />
          {/* Subtle limestone courses */}
          <path d="M90 54 H122 M76 74 H136 M62 94 H150" strokeOpacity="0.24" />
          {/* Nile felucca boat */}
          <path d="M24 108 H66 L58 116 H32 Z" />
          <path d="M44 108 Q54 78 60 66 Q44 76 34 102 Z" fill="#0aa3a9" fillOpacity="0.08" />
          <Waves y={120} />
        </>
      );

    case 'CMN': // Casablanca Maarif — Hassan II Mosque minaret over the Atlantic
      return (
        <>
          {/* Prayer hall roofline */}
          <path d="M36 108 V78 H148 V108" fill="#13162A" fillOpacity="0.04" />
          <path d="M52 108 V92 A8 8 0 0 1 68 92 V108 M76 108 V92 A8 8 0 0 1 92 92 V108 M100 108 V92 A8 8 0 0 1 116 92 V108" strokeOpacity="0.6" />
          {/* Soaring square minaret */}
          <rect x="134" y="28" width="28" height="80" fill="#13162A" fillOpacity="0.06" />
          <path d="M130 28 H166" />
          <rect x="141" y="18" width="14" height="10" />
          <path d="M148 10 V18" />
          <path d="M142 54 A6 6 0 0 1 154 54 V70 H142 Z" strokeOpacity="0.55" />
          <Waves y={114} />
        </>
      );

    case 'DXB': // Dubai Alserkal — Burj Khalifa needle spire & desert dune curve
      return (
        <>
          {/* Sweeping Arabian dune */}
          <path d="M18 120 Q72 86 122 108 Q164 84 202 120" strokeOpacity="0.3" />
          {/* Tiered Burj Khalifa spire */}
          <path d="M88 120 V96 H94 V78 H100 V58 H105 V38 H108 V16 L110 8 L112 16 V38 H115 V58 H120 V78 H126 V96 H132 V120 Z" fill="#13162A" fillOpacity="0.07" />
          <path d="M110 8 V120" strokeOpacity="0.35" />
          {/* Sun arc */}
          <circle cx="154" cy="44" r="11" stroke="#0aa3a9" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    case 'AMM': // Amman Weibdeh — Petra Treasury classical rock-cut facade
      return (
        <>
          {/* Sandstone cliff frame */}
          <path d="M36 120 V30 L60 22 H160 L184 30 V120" strokeOpacity="0.3" />
          {/* Upper tholos urn & broken pediment */}
          <path d="M98 46 Q110 30 122 46" />
          <path d="M110 24 V32" />
          <path d="M68 58 L84 44 L96 58 M124 58 L136 44 L152 58" />
          {/* Lower classical pediment & columns */}
          <path d="M64 78 L110 58 L156 78 Z" fill="#13162A" fillOpacity="0.05" />
          <path d="M72 78 V120 M88 78 V120 M104 78 V120 M116 78 V120 M132 78 V120 M148 78 V120" />
          <path d="M104 120 V98 H116 V120" fill="#13162A" fillOpacity="0.1" />
          <BaseLine />
        </>
      );

    /* ─── HANSEATIC & NORTHERN EUROPE ─────────────────────────── */
    case 'HAM': // Hamburg HafenCity — Elbphilharmonie wave roof on brick base
      return (
        <>
          {/* Historic red-brick warehouse base */}
          <rect x="44" y="76" width="132" height="36" fill="#13162A" fillOpacity="0.07" />
          {[56, 70, 84, 98, 112, 126, 140, 154, 168].map((x) => (
            <path key={x} d={`M${x} 84 V104`} strokeOpacity="0.35" />
          ))}
          {/* Iconic glassy wave-crown superstructure */}
          <path
            d="M44 76 V54 Q76 36 108 52 Q140 66 176 30 V76 Z"
            fill="#0aa3a9"
            fillOpacity="0.08"
          />
          <path d="M44 64 Q80 48 112 60 Q144 72 176 46" strokeOpacity="0.45" />
          <Waves y={118} />
        </>
      );

    case 'TLL': // Tallinn Kalamaja — Medieval Old Town spire & stepped gable houses
      return (
        <>
          {/* Left stepped gable townhouse */}
          <path d="M42 120 V76 H52 V64 H64 V54 H74 V64 H86 V76 H96 V120" fill="#13162A" fillOpacity="0.04" />
          <rect x="54" y="84" width="8" height="11" strokeOpacity="0.55" />
          <rect x="74" y="84" width="8" height="11" strokeOpacity="0.55" />
          {/* Tall Old Town Gothic spire */}
          <path d="M104 120 V68 H134 V120" fill="#13162A" fillOpacity="0.06" />
          <path d="M102 68 L119 16 L136 68 Z" fill="#13162A" fillOpacity="0.08" />
          <path d="M119 10 V16" />
          {/* Right turret house */}
          <path d="M140 120 V78 H172 V120" />
          <path d="M138 78 L156 60 L174 78 Z" />
          <BaseLine />
        </>
      );

    case 'RTM': // Rotterdam Katendrecht — Erasmusbrug swan bridge pylon
      return (
        <>
          {/* Iconic angled swan pylon */}
          <path d="M106 106 L124 20 L132 22 L120 68 L116 106" fill="#13162A" fillOpacity="0.07" />
          {/* Harp cables */}
          <g strokeOpacity="0.55" strokeWidth="1.05">
            <path d="M124 24 L42 96" />
            <path d="M123 36 L60 96" />
            <path d="M121 48 L78 96" />
            <path d="M119 60 L92 96" />
            <path d="M130 28 L178 96" />
            <path d="M126 48 L156 96" />
          </g>
          <path d="M24 96 H196" strokeWidth="2.1" />
          <Waves y={114} />
        </>
      );

    case 'LON': // London Shoreditch — Tower Bridge twin towers & bascule span
      return (
        <>
          {/* Left & right Gothic towers */}
          <rect x="64" y="42" width="22" height="68" fill="#13162A" fillOpacity="0.06" />
          <path d="M62 42 L75 24 L88 42 Z" />
          <rect x="134" y="42" width="22" height="68" fill="#13162A" fillOpacity="0.06" />
          <path d="M132 42 L145 24 L158 42 Z" />
          {/* Upper walkway */}
          <path d="M86 52 H134 M86 58 H134" strokeWidth="1.5" />
          {/* Suspension curves */}
          <path d="M24 92 Q48 80 64 52" strokeOpacity="0.65" />
          <path d="M156 52 Q172 80 196 92" strokeOpacity="0.65" />
          {/* Lower bridge deck */}
          <path d="M22 92 H198" strokeWidth="2" />
          <path d="M86 84 A24 24 0 0 1 134 84" strokeOpacity="0.45" />
          <Waves y={114} />
        </>
      );

    /* ─── MEDITERRANEAN & ATLANTIC ────────────────────────────── */
    case 'LIS': // Lisbon Ribeira — Iconic Tram 28 climbing hillside track
      return (
        <>
          {/* Tilted hillside tram car */}
          <g transform="rotate(-6 110 74)">
            <rect x="62" y="48" width="96" height="48" rx="10" fill="#13162A" fillOpacity="0.05" />
            <path d="M62 76 H158" strokeOpacity="0.7" />
            {[74, 94, 114, 134].map((x) => (
              <rect key={x} x={x} y="56" width="13" height="14" rx="2" fill="#0aa3a9" fillOpacity="0.1" />
            ))}
            {/* Pantograph wire connector */}
            <path d="M110 48 L96 34 L110 24 L124 34 Z" strokeWidth="1.15" />
            {/* Wheels */}
            <circle cx="86" cy="100" r="6" />
            <circle cx="134" cy="100" r="6" />
          </g>
          {/* Overhead catenary & inclined track */}
          <path d="M24 32 L196 14" strokeOpacity="0.35" strokeDasharray="3 3" />
          <path d="M24 118 L196 100" strokeOpacity="0.55" />
          <BaseLine y={122} />
        </>
      );

    case 'OPO': // Porto Cedofeita — Dom Luís I double-deck iron arch bridge
      return (
        <>
          {/* Upper deck */}
          <path d="M26 42 H194" strokeWidth="2" />
          {/* Grand sweeping iron arch */}
          <path d="M40 108 Q110 24 180 108" strokeWidth="1.8" fill="#13162A" fillOpacity="0.04" />
          <path d="M54 108 Q110 44 166 108" strokeOpacity="0.55" />
          {/* Vertical iron truss struts */}
          {[68, 86, 110, 134, 152].map((x) => (
            <path key={x} d={`M${x} 42 V72`} strokeOpacity="0.45" strokeWidth="1.1" />
          ))}
          {/* Lower river deck */}
          <path d="M36 96 H184" strokeWidth="1.4" />
          <Waves y={116} />
        </>
      );

    case 'BCN': // Barcelona Poblenou — Sagrada Família organic spires & rose window
      return (
        <>
          {/* Four tall parabolic spires */}
          <path d="M62 120 Q64 52 72 34 Q80 52 82 120" fill="#13162A" fillOpacity="0.04" />
          <path d="M84 120 Q88 38 96 20 Q104 38 108 120" fill="#13162A" fillOpacity="0.06" />
          <path d="M112 120 Q116 38 124 20 Q132 38 136 120" fill="#13162A" fillOpacity="0.06" />
          <path d="M138 120 Q140 52 148 34 Q156 52 158 120" fill="#13162A" fillOpacity="0.04" />
          {/* Central rose window */}
          <circle cx="110" cy="84" r="11" fill="#0aa3a9" fillOpacity="0.12" />
          <circle cx="110" cy="84" r="4" />
          {/* Spire finial crosses */}
          <path d="M72 28 V34 M96 14 V20 M124 14 V20 M148 28 V34" />
          <path d="M98 120 V104 A12 12 0 0 1 122 104 V120" />
          <BaseLine />
        </>
      );

    /* ─── SOUTH ASIA ──────────────────────────────────────────── */
    case 'BLR': // Bengaluru Indiranagar — Vidhana Soudha grand dome & banyan canopy
      return (
        <>
          <path d="M36 120 V82 H184 V120" fill="#13162A" fillOpacity="0.04" />
          {/* Central neo-Dravidian dome */}
          <path d="M84 82 V64 H136 V82" />
          <path d="M92 64 C92 40 128 40 128 64" fill="#13162A" fillOpacity="0.07" />
          <path d="M110 34 V44" />
          {/* Corner pavilion chhatris */}
          <path d="M40 82 V68 H56 V82 M42 68 Q48 56 54 68" />
          <path d="M164 82 V68 H180 V82 M166 68 Q172 56 178 68" />
          {/* Pillared veranda */}
          {[56, 72, 88, 104, 120, 136, 152, 168].map((x) => (
            <path key={x} d={`M${x} 88 V116`} strokeOpacity="0.45" />
          ))}
          <BaseLine />
        </>
      );

    case 'BOM': // Mumbai Bandra — Gateway of India Indo-Saracenic arch
      return (
        <>
          <path d="M48 110 V52 H172 V110" fill="#13162A" fillOpacity="0.05" />
          {/* Central scalloped triumphal arch */}
          <path d="M84 110 V76 Q84 56 110 50 Q136 56 136 76 V110" />
          {/* Corner domed turrets */}
          <path d="M48 52 L54 34 L60 52 M160 52 L166 34 L172 52" />
          <path d="M92 52 Q110 26 128 52" strokeOpacity="0.6" />
          <path d="M110 22 V30" />
          {/* Side portals */}
          <path d="M60 110 V88 A7 7 0 0 1 74 88 V110 M146 110 V88 A7 7 0 0 1 160 88 V110" strokeOpacity="0.6" />
          <Waves y={116} />
        </>
      );

    case 'CMB': // Colombo Cinnamon Gardens — Lotus Tower spire & palm
      return (
        <>
          {/* Tall geometric spire stem */}
          <path d="M104 118 L107 58 H113 L116 118" fill="#13162A" fillOpacity="0.06" />
          {/* Blossoming lotus bud head */}
          <path d="M96 58 Q92 40 110 26 Q128 40 124 58 Z" fill="#0aa3a9" fillOpacity="0.1" />
          <path d="M103 58 Q103 42 110 30 Q117 42 117 58" strokeOpacity="0.55" />
          <path d="M110 10 V26" />
          {/* Wide octagonal base */}
          <path d="M82 118 L92 100 H128 L138 118" fill="#13162A" fillOpacity="0.05" />
          {/* Coastal palm silhouette */}
          <path d="M50 118 Q44 92 54 74 M54 74 L40 72 M54 74 L52 60 M54 74 L68 70" strokeOpacity="0.5" />
          <BaseLine />
        </>
      );

    /* ─── SOUTHEAST ASIA ──────────────────────────────────────── */
    case 'SIN': // Singapore Kampong — Marina Bay Sands sky-deck & Supertree
      return (
        <>
          {/* Three iconic slanted hotel towers */}
          <path d="M46 112 L52 50 H66 L60 112" fill="#13162A" fillOpacity="0.06" />
          <path d="M80 112 L84 50 H98 L94 112" fill="#13162A" fillOpacity="0.06" />
          <path d="M114 112 L116 50 H130 L128 112" fill="#13162A" fillOpacity="0.06" />
          {/* Sweeping boat-shaped SkyPark */}
          <path d="M36 46 Q92 38 148 48 L142 54 Q92 46 42 52 Z" fill="#13162A" fillOpacity="0.1" />
          {/* Supertree Grove */}
          <path d="M172 112 V72 M156 68 Q172 80 188 68" stroke="#0aa3a9" strokeWidth="1.4" />
          <path d="M160 66 Q172 60 184 66" stroke="#0aa3a9" strokeOpacity="0.5" />
          <Waves y={118} />
        </>
      );

    case 'CGK': // Jakarta Kemang — Monas National Monument flame obelisk
      return (
        <>
          {/* Wide elevated goblet base */}
          <path d="M62 120 L74 102 H146 L158 120" fill="#13162A" fillOpacity="0.04" />
          <path d="M80 102 L94 90 H126 L140 102 Z" fill="#13162A" fillOpacity="0.06" />
          {/* Tapered marble obelisk */}
          <path d="M103 90 L106 38 H114 L117 90" fill="#13162A" fillOpacity="0.05" />
          {/* Observation deck */}
          <rect x="100" y="34" width="20" height="5" />
          {/* Golden flame finial */}
          <path d="M110 34 C102 26 105 16 110 10 C115 16 118 26 110 34 Z" fill="#0aa3a9" fillOpacity="0.22" />
          <BaseLine />
        </>
      );

    case 'SGN': // Ho Chi Minh District 1 — Bitexco lotus tower & helipad
      return (
        <>
          {/* Sculpted lotus-bud skyscraper */}
          <path d="M88 120 Q84 72 96 24 L112 18 Q128 60 124 120 Z" fill="#13162A" fillOpacity="0.06" />
          {/* Signature jutting helipad */}
          <path d="M120 52 H148" strokeWidth="2.1" />
          <path d="M122 52 L134 62" strokeOpacity="0.55" />
          {/* Glass vertical ribs */}
          <path d="M98 120 Q96 74 104 28 M112 120 Q114 74 112 24" strokeOpacity="0.38" />
          {/* Side historic low-rise roofline */}
          <path d="M52 120 V92 H84" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    case 'BKK': // Bangkok Ari — Wat Arun stepped Thai prang spire & Chao Phraya
      return (
        <>
          {/* Central Khmer-style tiered prang */}
          <path d="M86 112 V88 H92 V70 H98 V52 H103 V36 H107 V22 L110 12 L113 22 V36 H117 V52 H122 V70 H128 V88 H134 V112 Z" fill="#13162A" fillOpacity="0.06" />
          {/* Side companion spires */}
          <path d="M58 112 V86 L66 64 L74 86 V112" strokeOpacity="0.6" />
          <path d="M146 112 V86 L154 64 L162 86 V112" strokeOpacity="0.6" />
          <path d="M94 88 H126 M98 70 H122 M103 52 H117" strokeOpacity="0.45" />
          <Waves y={118} />
        </>
      );

    /* ─── EAST ASIA ───────────────────────────────────────────── */
    case 'TYO': // Tokyo Shibuya — Mount Fuji snow-cap & classic torii gate
      return (
        <>
          {/* Iconic Mt. Fuji silhouette */}
          <path d="M26 118 Q74 96 98 46 H122 Q146 96 194 118" fill="#13162A" fillOpacity="0.04" />
          {/* Crisp snow cap line */}
          <path d="M88 64 L98 60 L105 66 L112 58 L120 65 L132 62" strokeOpacity="0.55" />
          {/* Minimalist torii gate in foreground */}
          <path d="M78 86 Q110 92 142 86" strokeWidth="2" />
          <path d="M84 96 H136" strokeWidth="1.4" />
          <path d="M92 89 V120 M128 89 V120" strokeWidth="1.7" />
          <circle cx="162" cy="40" r="10" stroke="#bb1e07" strokeOpacity="0.45" />
          <BaseLine />
        </>
      );

    case 'SEL': // Seoul Seongsu — N Seoul Tower atop Namsan hill & hanok eaves
      return (
        <>
          <path d="M24 120 Q68 88 110 94 Q152 88 196 120" fill="#13162A" fillOpacity="0.04" />
          {/* N Seoul Tower */}
          <path d="M107 94 V48 M113 94 V48" />
          <rect x="98" y="38" width="24" height="10" rx="2" fill="#13162A" fillOpacity="0.08" />
          <path d="M102 38 L108 26 H112 L118 38" />
          <path d="M110 12 V26" />
          {/* Curved hanok pavilion roof foreground left */}
          <path d="M38 104 Q60 96 82 104" strokeWidth="1.6" />
          <path d="M48 104 V120 M72 104 V120" />
          <BaseLine />
        </>
      );

    case 'TPE': // Taipei Da'an — Taipei 101 stacked bamboo-box tiers
      return (
        <>
          {/* Tapered base */}
          <path d="M90 120 L95 96 H125 L130 120" fill="#13162A" fillOpacity="0.06" />
          {/* 5 signature flared bamboo segments */}
          {[84, 72, 60, 48, 36].map((y) => (
            <path
              key={y}
              d={`M98 ${y + 12} L94 ${y} H126 L122 ${y + 12} Z`}
              fill="#13162A"
              fillOpacity="0.04"
            />
          ))}
          {/* Needle antenna */}
          <path d="M104 36 V26 H116 V36 M110 10 V26" />
          {/* Circular coin emblem detail */}
          <circle cx="110" cy="108" r="5" strokeOpacity="0.5" />
          <BaseLine />
        </>
      );

    /* ─── AMERICAS ────────────────────────────────────────────── */
    case 'AUS': // Austin Eastside — Texas Capitol dome & Congress Ave bridge horizon
      return (
        <>
          <path d="M38 118 V90 H182 V118" fill="#13162A" fillOpacity="0.04" />
          <path d="M84 90 V70 H136 V90" />
          <path d="M92 70 C92 42 128 42 128 70" fill="#13162A" fillOpacity="0.07" />
          <path d="M106 46 H114 V38 H106 Z M110 30 V38" />
          {/* Iconic little evening bats arcing over sky */}
          <path d="M44 48 Q48 44 52 48 Q56 44 60 48" strokeOpacity="0.55" strokeWidth="1.1" />
          <path d="M154 42 Q158 38 162 42 Q166 38 170 42" strokeOpacity="0.55" strokeWidth="1.1" />
          <path d="M138 56 Q141 53 144 56 Q147 53 150 56" strokeOpacity="0.4" strokeWidth="1" />
          <BaseLine />
        </>
      );

    case 'NYC': // Brooklyn Williamsburg — Brooklyn Bridge Gothic arches & skyline
      return (
        <>
          {/* Classic twin-arch stone tower */}
          <path d="M78 112 V32 H142 V112" fill="#13162A" fillOpacity="0.05" />
          <path d="M90 112 V62 A10 10 0 0 1 106 62 V112" />
          <path d="M114 112 V62 A10 10 0 0 1 130 62 V112" />
          {/* Sweeping main cables */}
          <path d="M22 86 Q56 64 78 36" strokeWidth="1.5" />
          <path d="M142 36 Q164 64 198 86" strokeWidth="1.5" />
          {/* Diagonal stay web */}
          <g strokeOpacity="0.45" strokeWidth="1">
            <path d="M78 40 L36 96 M78 52 L54 96 M142 40 L184 96 M142 52 L166 96" />
          </g>
          <path d="M20 96 H200" strokeWidth="1.9" />
          <Waves y={118} />
        </>
      );

    case 'MDE': // Medellín El Poblado — Aburrá Valley mountains & Metrocable gondola
      return (
        <>
          {/* Layered Andean valley peaks */}
          <path d="M18 120 L62 66 L104 98 L148 48 L202 120" fill="#13162A" fillOpacity="0.05" />
          <path d="M48 120 L92 80 L132 120" strokeOpacity="0.35" />
          {/* Metrocable line */}
          <path d="M26 76 L192 34" stroke="#0aa3a9" strokeWidth="1.25" />
          {/* Support pylon */}
          <path d="M144 52 V98 M136 52 H152" strokeOpacity="0.65" />
          {/* Cable car cabins */}
          <g>
            <path d="M76 63 V71" />
            <rect x="69" y="71" width="14" height="10" rx="2" fill="#13162A" fillOpacity="0.14" />
            <path d="M126 51 V58" />
            <rect x="119" y="58" width="14" height="10" rx="2" fill="#13162A" fillOpacity="0.14" />
          </g>
          <BaseLine />
        </>
      );

    case 'GRU': // São Paulo Pinheiros — Ponte Estaiada X-shaped cable-stayed bridge
      return (
        <>
          {/* Signature X-frame concrete pylon */}
          <path d="M84 112 L110 22 L136 112" strokeWidth="2.1" />
          <path d="M98 62 H122" strokeWidth="1.6" />
          {/* Crisscrossing harp cables */}
          <g stroke="#0aa3a9" strokeOpacity="0.6" strokeWidth="1.05">
            <path d="M110 28 L34 96" />
            <path d="M107 40 L56 96" />
            <path d="M103 52 L74 96" />
            <path d="M110 28 L186 96" />
            <path d="M113 40 L164 96" />
            <path d="M117 52 L146 96" />
          </g>
          {/* Curved double bridge deck */}
          <path d="M22 92 Q110 100 198 92" strokeWidth="2" />
          <Waves y={116} />
        </>
      );

    default:
      return (
        <>
          <path d="M40 120 Q80 86 110 98 Q148 80 182 120" strokeOpacity="0.35" />
          <rect x="78" y="48" width="64" height="72" rx="4" fill="#13162A" fillOpacity="0.05" />
          <path d="M96 120 V90 A14 14 0 0 1 124 90 V120" />
          <circle cx="110" cy="68" r="7" />
          <BaseLine />
        </>
      );
  }
}
