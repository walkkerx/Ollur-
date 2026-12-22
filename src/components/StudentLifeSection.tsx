import {
  STUDENT_LIFE_GALLERY,
  STUDENT_STORY_IMAGE,
  STUDENT_STORY_QUOTE,
} from '../data/properties';
import { ResilientImage } from './ResilientImage';

interface StudentLifeSectionProps {
  onBookNow: () => void;
}

export function StudentLifeSection({ onBookNow }: StudentLifeSectionProps) {
  const paragraphs = STUDENT_STORY_QUOTE.split('\n');

  return (
    <section className="bg-[#0aa3a9] text-[#111111] py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Eyebrow Rule */}
        <div className="border-t border-black/30 pt-4 mb-8 flex items-center gap-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#111111]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
          <span>Loved by more than 5000 students</span>
        </div>

        <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-tight text-[#111111] mb-8">
          Hear from our students
        </h2>

        {/* Split Feature: Student Photo + Long Italic Story Quote */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-10">
          <div className="lg:col-span-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-black/10">
              <ResilientImage
                src={STUDENT_STORY_IMAGE}
                alt="Basecamp student smiling in the lounge"
                fallbackGradient="from-[#077b80] to-[#111111]"
                fallbackLabel="Basecamp Student Life"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-8 relative">
            <span
              aria-hidden="true"
              className="font-display text-[88px] sm:text-[120px] leading-none text-white/25 absolute -top-6 sm:-top-10 -left-1 sm:-left-4 select-none pointer-events-none"
            >
              &ldquo;
            </span>
            <blockquote className="relative z-10 italic text-base sm:text-xl leading-relaxed text-[#111111] space-y-2">
              {paragraphs.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </blockquote>
          </div>
        </div>

        {/* 6-Column Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {STUDENT_LIFE_GALLERY.map((item) => (
            <figure key={item.title} className="flex flex-col">
              <div className="aspect-square rounded-xl overflow-hidden bg-black/10 mb-2.5">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackGradient="from-[#077b80] to-[#201F1F]"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="font-display text-xs sm:text-[13px] font-bold leading-snug text-[#111111]">
                {item.title}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Centered Black Pill Button */}
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onBookNow}
            className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#bb1e07] transition-colors cursor-pointer"
          >
            Book Your Room
          </button>
        </div>
      </div>
    </section>
  );
}
