import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe2, LayoutGrid, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { STUDENT_PROPERTIES } from '../data/properties';
import { useLocale } from '../contexts/LocaleContext';
import type { CountryFilter, Property } from '../types';
import { BuildingSketch } from './BuildingSketch';
import { GlobalRouteMap } from './GlobalRouteMap';
import { Reveal } from './Reveal';

interface LocationsSectionProps {
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
}

type PlanFilter = 'all' | 'pod' | 'ensuite' | 'micropass' | 'flex';
type BudgetFilter = 'any' | '60' | '120' | '250' | '400';
type SortMode = 'featured' | 'price' | 'rooms';

const FILTERS: Array<{ id: CountryFilter; label: string }> = [
  { id: 'All', label: 'ALL' },
  { id: 'East Africa', label: 'EAST AFRICA' },
  { id: 'West & Central Africa', label: 'WEST & CENTRAL AFRICA' },
  { id: 'Southern Africa & Sahel', label: 'SOUTHERN AFRICA & SAHEL' },
  { id: 'North Africa & Middle East', label: 'NORTH AFRICA & MIDDLE EAST' },
  { id: 'Hanseatic & Northern Europe', label: 'HANSEATIC EUROPE' },
  { id: 'Mediterranean & Atlantic', label: 'MEDITERRANEAN & ATLANTIC' },
  { id: 'South Asia', label: 'SOUTH ASIA' },
  { id: 'Southeast Asia', label: 'SOUTHEAST ASIA' },
  { id: 'East Asia', label: 'EAST ASIA' },
  { id: 'Americas', label: 'AMERICAS' },
];

export function LocationsSection({ onSelectProperty, onQuickBook }: LocationsSectionProps) {
  const { formatFromUsd, t } = useLocale();
  const [viewMode, setViewMode] = useState<'cards' | 'map'>('cards');
  const [filter, setFilter] = useState<CountryFilter>('All');
  const [planFilter, setPlanFilter] = useState<PlanFilter>('all');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('any');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visibleProperties = useMemo(() => {
    let list = STUDENT_PROPERTIES.filter((p) => {
      if (filter !== 'All' && p.country !== filter) return false;

      if (planFilter === 'pod' && !p.rooms.some((r) => r.name.toLowerCase().includes('pod'))) {
        return false;
      }
      if (
        planFilter === 'ensuite' &&
        !p.rooms.some((r) => r.name.toLowerCase().includes('en-suite'))
      ) {
        return false;
      }
      if (
        planFilter === 'micropass' &&
        !p.rooms.some((r) => r.name.toLowerCase().includes('micro-pass'))
      ) {
        return false;
      }
      if (planFilter === 'flex' && !p.supportsShortStay) {
        return false;
      }

      if (budgetFilter !== 'any') {
        const capUsd = Number(budgetFilter);
        const monthly =
          planFilter === 'ensuite'
            ? p.rooms.find((r) => r.name.toLowerCase().includes('en-suite'))?.monthlyPrice ||
              p.startingMonthly ||
              0
            : p.startingMonthly || 0;
        if (monthly > capUsd) return false;
      }

      return true;
    });

    if (sortMode === 'price') {
      list = [...list].sort((a, b) => (a.startingMonthly || 0) - (b.startingMonthly || 0));
    } else if (sortMode === 'rooms') {
      list = [...list].sort((a, b) => b.totalRooms - a.totalRooms);
    }

    return list;
  }, [filter, planFilter, budgetFilter, sortMode]);

  const hasActiveFilters =
    filter !== 'All' || planFilter !== 'all' || budgetFilter !== 'any' || sortMode !== 'featured';

  const resetAllFilters = () => {
    setFilter('All');
    setPlanFilter('all');
    setBudgetFilter('any');
    setSortMode('featured');
  };

  const scrollTrack = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === 'next' ? el.clientWidth * 0.72 : -el.clientWidth * 0.72,
      behavior: 'smooth',
    });
  };

  return (
    <section id="locations" className="bg-[#B7FFBF] py-14 sm:py-20 overflow-x-clip">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-[2.5rem] lg:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#111111]">
              {t('loc_title')}
            </h2>

            {/* Cards / Map Segmented Toggle */}
            <div
              className="inline-flex items-center p-1 rounded-full bg-white/75 border border-[#111111]/15 shrink-0 self-start sm:self-auto"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-[#111111] text-white'
                    : 'text-[#111111] hover:bg-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {t('loc_view_cards')}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-[#111111] text-white'
                    : 'text-[#111111] hover:bg-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                {t('loc_view_map')}
              </button>
            </div>
          </div>

          {/* Region Filter Pills — exact Basecamp style */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-transparent border-[#111111]/45 text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Smart Filter Row: Plan Type + Budget + Sort */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#111111]/70 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter
            </span>

            <select
              aria-label="Filter by stay plan"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as PlanFilter)}
              className="px-3.5 py-1.5 rounded-full bg-white/90 border border-[#111111]/20 text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="all">{t('loc_all_plans')}</option>
              <option value="pod">Builder Pod</option>
              <option value="ensuite">Private En-suite</option>
              <option value="micropass">Micro-Pass</option>
              <option value="flex">Flex Night</option>
            </select>

            <select
              aria-label="Filter by monthly budget"
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value as BudgetFilter)}
              className="px-3.5 py-1.5 rounded-full bg-white/90 border border-[#111111]/20 text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="any">{t('loc_any_budget')}</option>
              <option value="60">≤ {formatFromUsd(60)}/{t('loc_mo')}</option>
              <option value="120">≤ {formatFromUsd(120)}/{t('loc_mo')}</option>
              <option value="250">≤ {formatFromUsd(250)}/{t('loc_mo')}</option>
              <option value="400">≤ {formatFromUsd(400)}/{t('loc_mo')}</option>
            </select>

            <select
              aria-label="Sort outposts"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="px-3.5 py-1.5 rounded-full bg-white/90 border border-[#111111]/20 text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="featured">{t('loc_sort_featured')}</option>
              <option value="price">{t('loc_sort_price')}</option>
              <option value="rooms">{t('loc_sort_rooms')}</option>
            </select>

            <span className="text-xs font-semibold text-[#111111]/70 ml-auto tabular-nums">
              {visibleProperties.length} {t('loc_outposts_count')}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#111111] text-white text-[11px] font-bold hover:bg-[#bb1e07] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t('loc_reset')}
              </button>
            )}
          </div>
        </Reveal>

        {/* Map View or Horizontal Card Carousel */}
        {viewMode === 'map' ? (
          <div className="mt-7 animate-panel-swap">
            <GlobalRouteMap
              properties={visibleProperties}
              activeRegion={filter}
              onSelectProperty={onSelectProperty}
              onQuickBook={onQuickBook}
            />
          </div>
        ) : visibleProperties.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white/90 p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#111111]">{t('loc_empty')}</p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-5 py-2 rounded-full bg-[#111111] text-white text-xs font-bold hover:bg-[#bb1e07] transition-colors cursor-pointer"
            >
              {t('loc_reset')}
            </button>
          </div>
        ) : (
          <>
            <div
              key={`${filter}-${planFilter}-${budgetFilter}-${sortMode}`}
              ref={trackRef}
              className="animate-panel-swap mt-7 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
            >
              {visibleProperties.map((prop) => (
                <button
                  key={prop.code}
                  type="button"
                  onClick={() => onSelectProperty(prop)}
                  className="snap-start shrink-0 w-[78vw] max-w-[300px] sm:w-[270px] bg-white rounded-xl p-5 flex flex-col justify-between text-left hover:-translate-y-1 transition-transform duration-200 shadow-[0_6px_20px_rgba(0,0,0,0.04)] cursor-pointer group min-h-[320px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                      {prop.countryName}
                    </p>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: prop.corridorColor }}
                      title={prop.country}
                    />
                  </div>

                  <div className="my-5 h-36 flex items-center justify-center">
                    <BuildingSketch code={prop.code} name={prop.name} />
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#111111] group-hover:text-[#bb1e07] transition-colors leading-tight">
                      {prop.name}
                    </h3>
                    <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                      {planFilter === 'flex'
                        ? `Flex from ${formatFromUsd(prop.startingNightly || 6)}/${t('loc_nt')}`
                        : planFilter === 'micropass'
                        ? `${t('loc_pass')} ${formatFromUsd(prop.startingDailyPass || 2.5)}/${t('loc_day')}`
                        : `${t('loc_pods_from')} ${formatFromUsd(prop.startingMonthly || 40)}/${t('loc_mo')} · ${t('loc_pass')} ${formatFromUsd(prop.startingDailyPass || 2.5)}/${t('loc_day')}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Bottom-right Carousel Arrows */}
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                aria-label="Previous locations"
                onClick={() => scrollTrack('prev')}
                className="w-9 h-9 rounded-full border border-[#111111]/45 hover:bg-white text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next locations"
                onClick={() => scrollTrack('next')}
                className="w-9 h-9 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
