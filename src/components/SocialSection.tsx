import { COMMUNITY_HIGHLIGHTS } from '../data/properties';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

export function SocialSection() {
  const doubled = [...COMMUNITY_HIGHLIGHTS, ...COMMUNITY_HIGHLIGHTS];

  return (
    <section className="bg-[#B7FFBF] text-[#111111] py-16 sm:py-24 overflow-x-clip">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="border-t border-[#111111]/30 pt-4 mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Community
            </span>
            <span>You will not be the only builder here</span>
          </div>

          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            Follow our community and get inspired
          </h2>
        </Reveal>
      </div>

      <div className="marquee-wrapper overflow-hidden">
        <div className="animate-marquee-left flex gap-5 w-max px-5">
          {doubled.map((post, idx) => (
            <article
              key={`${post.id}-${idx}`}
              className="w-[290px] sm:w-[340px] shrink-0 bg-white rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.05)]"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <ResilientImage
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#077b80]">
                  {post.tag}
                </p>
                <p className="text-sm text-[#111111] font-medium mt-1 leading-snug line-clamp-2">
                  {post.caption}
                </p>
                <p className="text-[11px] text-[#57534E] mt-2">{post.author}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
