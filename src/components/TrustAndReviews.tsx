import { useState } from 'react';
import { Star, Smartphone, FileCheck2, Zap, Quote, PenLine, ChevronDown } from 'lucide-react';
import { TRUST_STATS, TrustCategory, ReviewItem } from '../data/insuranceData';
import { BrandVideosSection } from './MediaAndNews';

const CATEGORIES: TrustCategory[] = ['All', 'Car', 'Bike', 'Commercial', 'Travel', 'Health'];

interface TrustAndReviewsProps {
  reviews: ReviewItem[];
  onOpenWriteReview: () => void;
}

export function TrustAndReviews({ reviews, onOpenWriteReview }: TrustAndReviewsProps) {
  const [statCat, setStatCat] = useState<TrustCategory>('All');
  const [reviewCat, setReviewCat] = useState<TrustCategory>('All');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const filteredReviews =
    reviewCat === 'All' ? reviews : reviews.filter((r) => r.category === reviewCat);
  const visibleReviews = showAllReviews ? filteredReviews : filteredReviews.slice(0, 6);

  return (
    <>
      {/* Trust Stats + Why Choose Us */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
              Why 8 Crore+ Customers Trust This Experience?
            </h2>
            <p className="mt-2 text-sm text-[#5f6368]">
              Filter milestones across insurance categories (reference metrics from layout capture).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Statistics category"
            className="mt-7 flex items-center justify-center flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = statCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatCat(cat)}
                  className={`h-10 px-4 rounded-full text-sm font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1a1a1a] text-[#ffbb00] border-[#1a1a1a]'
                      : 'bg-white text-[#444444] border-gray-300 hover:border-[#ffbb00]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {TRUST_STATS[statCat].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-[#fffbe5] border border-[#ffbb00]/50 p-5 text-center"
              >
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1a1a]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[#5c3d00]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-center text-[11px] text-gray-500">
            *Disclaimer: Displayed figures are illustrative reference benchmarks based on the captured layout.
          </p>

          {/* Why Choose Us */}
          <div className="mt-16 pt-14 border-t border-gray-200">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center text-[#1a1a1a] mb-10">
              Why Choose Us?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Smartphone,
                  title: 'Super-Simple Claims',
                  desc: 'Smartphone-enabled self-inspection completed in minutes with clear status updates.',
                },
                {
                  icon: FileCheck2,
                  title: 'Simple Documents',
                  desc: 'Plain-English policy wordings without confusing legal jargon or buried clauses.',
                },
                {
                  icon: Zap,
                  title: 'Totally Paperless',
                  desc: 'End-to-end digital buying, KYC, renewals, and PDF downloads with zero paperwork.',
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-gray-200 bg-white p-6 hover:border-[#ffbb00] hover:shadow-md transition-all"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-[#fff1cc] text-[#1a1a1a] flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#1a1a1a]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5f6368] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* "That's it, That's QuickCover" Video Showcase */}
      <BrandVideosSection />

      {/* Customer Reviews */}
      <section className="py-14 sm:py-20 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
                What Our Customers Have to Say about Us
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1a1a] text-white px-4 py-1.5 text-sm font-bold">
                  <Star className="w-4 h-4 fill-[#ffbb00] text-[#ffbb00]" aria-hidden="true" />
                  <span>4.7/5</span>
                </div>
                <span className="text-sm font-medium text-[#5f6368]">
                  (255K+ Customer Ratings)
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#fffbe5] border border-[#ffbb00]/50 text-[#1a1a1a]">
                  Google 4.9/5
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#fffbe5] border border-[#ffbb00]/50 text-[#1a1a1a]">
                  MouthShut 4.7/5
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#fffbe5] border border-[#ffbb00]/50 text-[#1a1a1a]">
                  Play Store 4.8/5
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenWriteReview}
              className="self-start lg:self-auto h-11 px-5 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              <span>Write a Review</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setReviewCat(cat);
                  setShowAllReviews(false);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  reviewCat === cat
                    ? 'bg-[#1a1a1a] text-[#ffbb00] border-[#1a1a1a]'
                    : 'bg-white text-[#444444] border-gray-300 hover:border-[#ffbb00]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleReviews.map((rev) => {
              const key = `${rev.name}-${rev.date}`;
              const isLong = rev.text.length > 170;
              const isExpanded = !!expanded[key];
              return (
                <article
                  key={key}
                  className="rounded-2xl bg-[#f7f8fa] border border-gray-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating ? 'fill-[#ffbb00] text-[#ffbb00]' : 'text-gray-300'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                        {rev.category}
                      </span>
                    </div>
                    <Quote className="w-5 h-5 text-[#ffbb00] mb-2" aria-hidden="true" />
                    <p className={`text-sm text-[#202124] leading-relaxed ${!isExpanded && isLong ? 'line-clamp-4' : ''}`}>
                      {rev.text}
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className="mt-2 text-xs font-bold text-[#b47b00] hover:underline cursor-pointer"
                      >
                        {isExpanded ? 'Show Less' : 'Read More'}
                      </button>
                    )}
                  </div>
                  <div className="mt-5 pt-4 border-t border-gray-200/80 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#1a1a1a]">{rev.name}</p>
                      <p className="text-gray-500">{rev.city}</p>
                    </div>
                    <span className="text-gray-500">{rev.date}</span>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredReviews.length > 6 && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowAllReviews((v) => !v)}
                className="h-11 px-6 rounded-full border border-gray-300 hover:border-[#ffbb00] bg-white text-[#1a1a1a] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>{showAllReviews ? 'Show Fewer Reviews' : `See All Reviews (${filteredReviews.length})`}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showAllReviews ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
