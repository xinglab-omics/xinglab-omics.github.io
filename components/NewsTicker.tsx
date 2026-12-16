"use client";

import { staticPageHref } from "@/lib/site-paths";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useAutoAdvance } from "@/lib/use-auto-advance";

type NewsTickerProps = {
  items: { title: string; summary: string; dateLabel: string; href: string }[];
};

export function NewsTicker({ items }: NewsTickerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const section = useRef<HTMLElement>(null);

  const nextItem = useCallback(() => {
    setActiveIndex((current) => (current + 1) % items.length);
  }, [items.length]);

  useAutoAdvance(section, items.length > 1 && !hoveredOrFocused && !userPaused, 6000, nextItem);

  if (items.length === 0) {
    return null;
  }

  const item = items[activeIndex];

  return (
    <section
      ref={section}
      className="border-y border-line bg-white"
      aria-label="Latest news"
      onMouseEnter={() => setHoveredOrFocused(true)}
      onMouseLeave={() => setHoveredOrFocused(false)}
      onFocusCapture={() => setHoveredOrFocused(true)}
      onBlurCapture={() => setHoveredOrFocused(false)}
    >
      <div className="page-shell grid gap-4 py-6 lg:grid-cols-[156px_minmax(0,1fr)_auto] lg:items-center lg:gap-8 lg:py-5">
        <div className="flex items-center gap-3 lg:block">
          <span className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-fudan">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-fudan" />
            <span>Latest news</span>
          </span>
          <p className="text-xs tabular-nums text-muted lg:mt-1">{item.dateLabel}</p>
        </div>

        <div className="min-w-0">
          <p className="text-[15.5px] font-medium leading-snug tracking-[-0.012em] text-ink">
            <a
              href={item.href}
              className="transition-colors duration-200 hover:text-fudan"
            >
              {item.title}
            </a>
          </p>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
            {item.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 lg:flex-col lg:items-end lg:justify-center lg:gap-2.5 lg:pt-0">
          <div className="flex items-center gap-1">
            {items.map((newsItem, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={newsItem.href}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show news item ${index + 1}: ${newsItem.title}`}
                  aria-current={active ? "true" : undefined}
                  className="group flex h-7 items-center justify-center px-1 focus-visible:rounded"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      active
                        ? "w-5 bg-fudan"
                        : "w-1.5 bg-ink/20 group-hover:bg-ink/45"
                    }`}
                  />
                </button>
              );
            })}
            {items.length > 1 ? (
              <button
                type="button"
                onClick={() => setUserPaused((current) => !current)}
                aria-label={userPaused ? "Play news rotation" : "Pause news rotation"}
                className="ml-1 inline-flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
              >
                {userPaused ? (
                  <Play aria-hidden="true" size={12} />
                ) : (
                  <Pause aria-hidden="true" size={12} />
                )}
              </button>
            ) : null}
          </div>

          <a
            href={staticPageHref("/news")}
            className="editorial-link group shrink-0"
          >
            <span>All news</span>
            <ArrowRight
              aria-hidden="true"
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
