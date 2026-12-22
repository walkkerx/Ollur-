import { ArrowUpRight } from 'lucide-react';

const CHANNELS = [
  { name: 'Instagram', handle: '@basecampstudent', url: 'https://www.instagram.com/basecampstudent/' },
  { name: 'TikTok', handle: '@basecampstudent', url: 'https://www.tiktok.com/@basecampstudent' },
  { name: 'Facebook', handle: 'Basecamp by Xior', url: 'https://www.facebook.com/basecampstudent/' },
  { name: 'LinkedIn', handle: 'Basecamp by Xior', url: 'https://www.linkedin.com/company/basecampstudent/' },
];

export function SocialSection() {
  return (
    <section className="bg-[#B7FFBF] py-16 sm:py-20">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="border-t border-black/30 pt-4 mb-8 flex flex-wrap items-center justify-between sm:grid sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#111111]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>Get Social</span>
          </div>
          <div className="text-left sm:pl-6">Latest social media posts</div>
        </div>

        <h2 className="font-display text-3xl sm:text-[2.85rem] font-bold tracking-tight text-[#111111] max-w-4xl leading-tight mb-8">
          Follow us on our social media channels and get inspired
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CHANNELS.map((ch) => (
            <a
              key={ch.name}
              href={ch.url}
              target="_blank"
              rel="noreferrer"
              className="group bg-white/80 hover:bg-white border border-black/10 rounded-xl px-5 py-4 flex items-center justify-between transition-colors"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#111111]">{ch.name}</p>
                <p className="text-xs text-[#57534E]">{ch.handle}</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
