import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LayoutGrid, Map as MapIcon, MapPin, Scale, Search, Users } from 'lucide-react';
import { CORRIDOR_META, STUDENT_PROPERTIES } from '../data/properties';
import { useLocale } from '../contexts/LocaleContext';
import type { CountryFilter, Property } from '../types';
import { GlobalRouteMap } from './GlobalRouteMap';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';
import { CompareDrawer } from './CompareDrawer';

interface FindCommunityPageProps {
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
  onBackHome: () => void;
  onOpenGroupBooking?: () => void;
}

const FOCUS_TAGS = [
  'All vibes',
  'Software & AI',
  'University Hub',
  'Coastal Sprint',
  'Fintech & Trade',
  'Design & Media',
] as const;

type FocusTag = (typeof FOCUS_TAGS)[number];

function matchesFocus(prop: Property, focus: FocusTag): boolean {
  if (focus === 'All vibes') return true;
  const hay = `${prop.tagline} ${prop.highlights.join(' ')} ${prop.distanceToUni} ${prop.name}`.toLowerCase();
  if (focus === 'Software & AI') return /software|ai|dev|tech|code|cloud|saas|data|deep/.test(hay);
  if (focus === 'University Hub') return /uni|campus|student|college|school|makerere|scholar/.test(hay);
  if (focus === 'Coastal Sprint') return /coast|ocean|beach|island|sea|harbor|port|zanzibar|lisbon|mombasa|cape/.test(hay);
  if (focus === 'Fintech & Trade') return /fintech|trade|finance|commerce|bank|market|hanseatic|guild|lagos|london|singapore/.test(hay);
  if (focus === 'Design & Media') return /design|creative|media|art|studio|music|culture/.test(hay);
  return true;
}

export function FindCommunityPage({
  onSelectProperty,
  onQuickBook,
  onBackHome,
  onOpenGroupBooking,
}: FindCommunityPageProps) {
  const { formatFromUsd, t } = useLocale();
  const [region, setRegion] = useState<CountryFilter>('All');
  const [focus, setFocus] = useState<FocusTag>('All vibes');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'map'>('cards');
  const [compareCodes, setCompareCodes] = useState<Property['code'][]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const selectedCompare = useMemo(
    () =>
      compareCodes
        .map((code) => STUDENT_PROPERTIES.find((p) => p.code === code))
        .filter((p): p is Property => Boolean(p)),
    [compareCodes]
  );

  const toggleCompare = (code: Property['code']) => {
    setCompareCodes((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= 3) return prev;
      return [...prev, code];
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STUDENT_PROPERTIES.filter((p) => {
      if (region !== 'All' && p.country !== region) return false;
      if (!matchesFocus(p, focus)) return false;
      if (q) {
        const hay = `${p.name} ${p.city} ${p.countryName} ${p.country} ${p.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [region, focus, search]);

  return (
    <div className="bg-white text-[#111111]">
      {/* Header Band */}
      <section className="bg-white pt-8 pb-10 border-b border-[#EFEEEA]">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#57534E] hover:text-[#111111] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </button>

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#bb1e07]" aria-hidden="true" />
                Find a Community
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]">
                Choose your city, meet your builders.
              </h1>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                Explore {STUDENT_PROPERTIES.length} active communities across 10 global regions. Filter by neighborhood, focus, or explore directly on the route map — your Ollur Passport Card unlocks every door.
              </p>
            </div>

            <div className="inline-flex items-center rounded-full bg-[#F6F5F1] border border-[#D9D6D2] p-1">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'cards' ? 'bg-[#111111] text-white' : 'text-[#57534E] hover:text-[#111111]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {t('loc_view_cards')}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'map' ? 'bg-[#111111] text-white' : 'text-[#57534E] hover:text-[#111111]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                {t('loc_view_map')}
              </button>
            </div>
          </div>

          {/* Location Search & Filters */}
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-[#8A8580] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search city, country, or neighborhood (e.g. Kampala, Lisbon)..."
                  className="w-full h-11 pl-10 pr-4 rounded-full border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                />
              </div>

              <div className="md:col-span-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {FOCUS_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setFocus(tag)}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      focus === tag
                        ? 'bg-[#0aa3a9] border-[#0aa3a9] text-white'
                        : 'bg-white border-[#D9D6D2] text-[#3F3C39] hover:border-[#111111]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setRegion('All')}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  region === 'All'
                    ? 'bg-[#111111] border-[#111111] text-white'
                    : 'bg-[#F6F5F1] border-transparent text-[#3F3C39] hover:border-[#111111]/30'
                }`}
              >
                All regions ({STUDENT_PROPERTIES.length})
              </button>
              {CORRIDOR_META.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setRegion(c.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    region === c.id
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-[#F6F5F1] border-transparent text-[#3F3C39] hover:border-[#111111]/30'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results Band */}
      <section className="bg-[#B7FFBF]/55 py-12 sm:py-16 min-h-[480px] pb-24">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3F3C39]">
            <span className="font-bold tabular-nums">
              Showing {filtered.length} {filtered.length === 1 ? 'community' : 'communities'} · Tap “Compare” on up to 3 houses
            </span>
            <div className="flex items-center gap-4">
              {onOpenGroupBooking && (
                <button
                  type="button"
                  onClick={onOpenGroupBooking}
                  className="inline-flex items-center gap-1.5 font-bold text-[#077b80] hover:underline cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  Booking for a school or team?
                </button>
              )}
              {(region !== 'All' || focus !== 'All vibes' || search.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setRegion('All');
                    setFocus('All vibes');
                    setSearch('');
                  }}
                  className="font-bold text-[#bb1e07] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {viewMode === 'map' ? (
            <GlobalRouteMap
              properties={filtered}
              activeRegion={region}
              onSelectProperty={onSelectProperty}
              onQuickBook={onQuickBook}
            />
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#D9D6D2] p-12 text-center space-y-3">
              <p className="font-display text-xl font-bold text-[#111111]">
                No communities match those filters.
              </p>
              <p className="text-sm text-[#57534E]">
                Try widening your region, clearing the search box, or switching vibes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((prop, idx) => (
                <Reveal key={prop.code} delayMs={(idx % 4) * 35}>
                  <article className="h-full rounded-2xl bg-white border border-[#111111]/8 overflow-hidden flex flex-col hover:shadow-[0_14px_30px_rgba(0,0,0,0.08)] transition-shadow">
                    <button
                      type="button"
                      onClick={() => onSelectProperty(prop)}
                      className="block relative aspect-[16/10] bg-[#EFEEEA] overflow-hidden text-left cursor-pointer"
                    >
                      <ResilientImage
                        src={prop.imageUrl}
                        alt={`${prop.name} community in ${prop.countryName}`}
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                      />
                      <span
                        className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-[0.08em]"
                        style={{ backgroundColor: prop.corridorColor }}
                      >
                        {prop.countryName}
                      </span>
                    </button>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-display text-lg font-bold text-[#111111] leading-snug">
                            {prop.name}
                          </h2>
                          <button
                            type="button"
                            onClick={() => toggleCompare(prop.code)}
                            disabled={!compareCodes.includes(prop.code) && compareCodes.length >= 3}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border transition-colors shrink-0 cursor-pointer disabled:opacity-40 ${
                              compareCodes.includes(prop.code)
                                ? 'bg-[#111111] border-[#111111] text-[#B7FFBF]'
                                : 'bg-[#F6F5F1] border-[#D9D6D2] text-[#3F3C39] hover:border-[#111111]'
                            }`}
                          >
                            {compareCodes.includes(prop.code) ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Scale className="w-3 h-3" />
                            )}
                            {compareCodes.includes(prop.code) ? 'Added' : 'Compare'}
                          </button>
                        </div>
                        <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
                          {prop.tagline}
                        </p>
                        <p className="text-[11px] font-medium text-[#3F3C39] flex items-center gap-1 pt-1">
                          <MapPin className="w-3 h-3 text-[#0aa3a9] shrink-0" />
                          <span className="truncate">{prop.distanceToUni}</span>
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#EFEEEA]">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[#57534E]">
                            Pods <strong className="text-[#111111]">{formatFromUsd(prop.startingMonthly || 40)}/mo</strong>
                          </span>
                          <span className="text-[#57534E]">
                            Pass <strong className="text-[#077b80]">{formatFromUsd(prop.startingDailyPass || 2.5)}/day</strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProperty(prop)}
                            className="flex-1 py-2 px-3 rounded-full border border-[#111111]/15 hover:border-[#111111] text-[#111111] text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Explore
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickBook(prop)}
                            className="flex-1 py-2 px-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            Book
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CompareDrawer
        selected={selectedCompare}
        modalOpen={compareOpen}
        onOpenModal={() => setCompareOpen(true)}
        onCloseModal={() => setCompareOpen(false)}
        onRemove={(code) => setCompareCodes((prev) => prev.filter((c) => c !== code))}
        onClear={() => {
          setCompareCodes([]);
          setCompareOpen(false);
        }}
        onSelectProperty={onSelectProperty}
        onQuickBook={onQuickBook}
      />
    </div>
  );
}
