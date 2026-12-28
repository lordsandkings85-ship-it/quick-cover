import { useState } from 'react';
import { Play, Clock, ArrowRight, Newspaper, Award } from 'lucide-react';
import { BRAND_VIDEOS, NEWS_ITEMS, PRESS_OUTLETS, BrandVideo, NewsItem } from '../data/insuranceData';

export function BrandVideosSection() {
  const [selected, setSelected] = useState<BrandVideo>(BRAND_VIDEOS[0]);
  const [playing, setPlaying] = useState(false);

  return (
    <section className="py-14 sm:py-20 bg-[#f7f8fa] border-y border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#b47b00] mb-1">
              Stories &amp; Highlights
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              That&apos;s it, That&apos;s QuickCover
            </h2>
          </div>
          <p className="text-sm text-[#5f6368] max-w-md">
            Awards, product explainers, and moments showcasing digital simplicity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured video preview stage */}
          <div className="lg:col-span-7 rounded-3xl bg-[#1a1a1a] text-white overflow-hidden relative flex flex-col justify-between p-6 sm:p-8 min-h-[300px] border border-gray-800">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#ffbb00]/15 blur-2xl"
            />
            <div className="relative flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffbb00] text-[#1a1a1a] text-[11px] font-bold uppercase px-3 py-1">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                {selected.tag}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-300 font-medium">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {selected.duration}
              </span>
            </div>

            <div className="relative my-8 flex flex-col items-start">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause preview' : 'Play video preview'}
                className="w-16 h-16 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105 mb-5"
              >
                <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
              </button>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold leading-snug max-w-xl">
                {selected.title}
              </h3>
              <p className="mt-2 text-sm text-gray-300 max-w-lg leading-relaxed">
                {selected.summary}
              </p>
              {playing && (
                <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#ffbb00] bg-white/10 border border-[#ffbb00]/40 px-3 py-1.5 rounded-full">
                  Connect a hosted video URL in data/insuranceData.ts to stream inline
                </p>
              )}
            </div>
          </div>

          {/* Video playlist */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {BRAND_VIDEOS.map((vid) => {
              const active = vid.id === selected.id;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => {
                    setSelected(vid);
                    setPlaying(false);
                  }}
                  className={`text-left rounded-2xl p-4 border cursor-pointer transition-all flex items-start gap-3 ${
                    active
                      ? 'bg-[#fffbe5] border-[#ffbb00] shadow-xs'
                      : 'bg-white border-gray-200 hover:border-[#ffbb00]/70'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                      active ? 'bg-[#ffbb00] text-[#1a1a1a]' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500">
                      <span className="text-[#b47b00]">{vid.tag}</span>
                      <span>•</span>
                      <span>{vid.duration}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#1a1a1a] line-clamp-2 leading-snug">
                      {vid.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface NewsSectionProps {
  onOpenArticle: (item: NewsItem) => void;
}

export function NewsSection({ onOpenArticle }: NewsSectionProps) {
  const [category, setCategory] = useState<'General' | 'Life'>('General');
  const items = NEWS_ITEMS.filter((n) => n.category === category);
  const lead = items[0];

  return (
    <section id="news" className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b47b00] mb-1">
              <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
              Press &amp; Coverage
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              QuickCover in the News
            </h2>
          </div>

          <div className="inline-flex rounded-full bg-gray-100 p-1 border border-gray-200 self-start sm:self-auto">
            {(['General', 'Life'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`h-9 px-5 rounded-full text-sm font-bold cursor-pointer transition-colors ${
                  category === tab
                    ? 'bg-[#ffbb00] text-[#1a1a1a] shadow-2xs'
                    : 'text-gray-600 hover:text-[#1a1a1a]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Lead article + 2 side articles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
          {lead && (
            <div className="lg:col-span-6 rounded-3xl bg-[#fffbe5] border border-[#ffbb00]/60 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-display font-extrabold text-sm px-3 py-1 rounded-full bg-[#1a1a1a] text-[#ffbb00]">
                    {lead.outlet}
                  </span>
                  <span className="text-xs font-medium text-[#5c3d00]">{lead.date}</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1a1a1a] leading-snug">
                  {lead.headline}
                </h3>
                <p className="mt-3 text-sm text-[#444444] leading-relaxed">{lead.excerpt}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenArticle(lead)}
                className="mt-6 self-start inline-flex items-center gap-1.5 text-sm font-bold text-[#1a1a1a] underline decoration-[#ffbb00] decoration-2 underline-offset-4 hover:text-[#b47b00] cursor-pointer"
              >
                <span>Read more</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            {items.slice(1).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-gray-200 hover:border-[#ffbb00] p-5 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-[#b47b00]">{item.outlet}</span>
                    <span className="text-[11px] text-gray-500">{item.date}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#1a1a1a] leading-snug">
                    {item.headline}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5f6368] leading-relaxed">{item.excerpt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenArticle(item)}
                  className="mt-3 self-start inline-flex items-center gap-1 text-xs font-bold text-[#1a1a1a] hover:text-[#b47b00] cursor-pointer"
                >
                  <span>Read more</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Media logos strip matching captured outlets */}
        <div className="pt-6 border-t border-gray-200">
          <p className="text-center text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-4">
            Featured Coverage Outlets (Layout Reference)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {PRESS_OUTLETS.map((name) => (
              <div
                key={name}
                className="h-12 rounded-xl bg-gray-50 border border-gray-200/80 flex items-center justify-center px-3 text-xs sm:text-sm font-display font-bold text-gray-600"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
