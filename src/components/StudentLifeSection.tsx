import { STUDENT_LIFE_GALLERY, STUDENT_STORY_IMAGE } from '../data/properties';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface StudentLifeSectionProps {
  onBookNow: () => void;
}

const DAY_TIMELINE = [
  { time: '06:30', title: 'Coffee and a shower', note: 'Solar-heated water, canteen coffee from $0.80.' },
  { time: '08:00', title: 'The work lounge fills', note: 'Desks, solar power and fibre — study, build, apply.' },
  { time: '13:00', title: 'Lunch with the house', note: 'Bowls, rice and local plates, paid with one tap.' },
  { time: '18:00', title: 'Cohort session', note: 'Accelerator demo day, a guest builder or a study group.' },
  { time: '22:00', title: 'Quiet hours', note: 'Pods are for sleeping. The lounge stays open for night owls.' },
];

export function StudentLifeSection({ onBookNow }: StudentLifeSectionProps) {
  return (
    <section className="bg-[#0aa3a9] text-[#111111] py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="border-t border-[#111111]/30 pt-4 mb-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>A day at Ollur</span>
          </div>

          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            From 6am coffee to the last commit
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <Reveal className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-lg bg-white/10">
              <ResilientImage
                src={STUDENT_STORY_IMAGE}
                alt="Builders sharing dinner at the long table"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-7">
            <div className="space-y-4">
              {DAY_TIMELINE.map((slot) => (
                <div
                  key={slot.time}
                  className="flex items-start gap-4 sm:gap-6 pb-4 border-b border-[#111111]/15 last:border-0 last:pb-0"
                >
                  <span className="font-display text-base sm:text-lg font-extrabold text-white tabular-nums shrink-0 w-14">
                    {slot.time}
                  </span>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#111111]">
                      {slot.title}
                    </h3>
                    <p className="text-sm text-[#111111]/85 mt-0.5">{slot.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* 4-Card Strip matching Basecamp thumbnail row */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {STUDENT_LIFE_GALLERY.map((item, idx) => (
            <Reveal key={item.title} delayMs={idx * 50}>
              <div className="space-y-2.5">
                <div className="rounded-xl overflow-hidden aspect-[4/3] bg-black/10">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>
                <p className="text-xs font-bold text-[#111111] leading-snug">{item.title}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={onBookNow}
            className="px-8 py-3.5 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Book your room
          </button>
        </div>
      </div>
    </section>
  );
}
