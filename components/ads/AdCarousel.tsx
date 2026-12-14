"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type AdSlide = {
  _id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  openInNewTab?: boolean;
};

const DEFAULT_AUTO_MS = 9000;

export default function AdCarousel({
  ads,
  className = "",
  /** CSS aspect ratio, e.g. "5/4" for slightly wide sidebar creatives */
  aspect = "5/4",
  autoMs = DEFAULT_AUTO_MS,
}: {
  ads: AdSlide[];
  className?: string;
  aspect?: string;
  autoMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = ads.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, autoMs);
    return () => window.clearInterval(timer);
  }, [count, index, paused, autoMs]);

  if (!count) return null;

  const go = (next: number) => {
    setIndex(((next % count) + count) % count);
  };

  return (
    <section
      className={`rounded-2xl border border-slate-100 bg-white p-3 sm:p-4 ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative overflow-hidden rounded-xl bg-slate-50"
        style={{ aspectRatio: aspect }}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {ads.map((ad) => {
            const media = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ad.imageUrl}
                alt={ad.title}
                className="h-full w-full object-cover"
                draggable={false}
              />
            );
            return (
              <div key={ad._id} className="h-full w-full shrink-0">
                {ad.linkUrl ? (
                  <a
                    href={ad.linkUrl}
                    target={ad.openInNewTab === false ? undefined : "_blank"}
                    rel={ad.openInNewTab === false ? undefined : "noopener noreferrer"}
                    className="block h-full w-full"
                  >
                    {media}
                  </a>
                ) : (
                  media
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-1.5" aria-label="Ad slides">
          {ads.map((ad, i) => (
            <button
              key={ad._id}
              type="button"
              aria-label={`Show ad ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === index
                  ? "w-6 bg-slate-900"
                  : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        {count > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous ad"
              onClick={() => go(index - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next ad"
              onClick={() => go(index + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
