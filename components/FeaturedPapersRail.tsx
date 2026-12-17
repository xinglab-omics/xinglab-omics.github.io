import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SiteImage } from "@/components/SiteImage";
import type { PaperSpotlight, Publication } from "@/lib/content";
import { staticPageHref, withBasePath } from "@/lib/site-paths";

type FeaturedPapersRailProps = {
  spotlights: PaperSpotlight[];
  totalPublications: number;
};

function publicationHref(publication: Publication) {
  if (publication.url) {
    return publication.url;
  }

  return staticPageHref("/publications");
}

const featuredRailScript = `{
  const root = document.querySelector("[data-papers-rail-section]");
  const rail = root?.querySelector("[data-papers-rail]");
  if (root && rail) {
    const prevBtns = Array.from(root.querySelectorAll("[data-rail-prev]"));
    const nextBtns = Array.from(root.querySelectorAll("[data-rail-next]"));
    const fadeLeft = root.querySelector('[data-rail-fade="left"]');
    const fadeRight = root.querySelector('[data-rail-fade="right"]');
    const progressBar = root.querySelector("[data-rail-progress]");
    const getStops = () => {
      const maxScroll = Math.max(Math.round(rail.scrollWidth - rail.clientWidth), 0);
      if (maxScroll <= 4) return [0];
      const cards = Array.from(rail.querySelectorAll("[data-rail-card]"));
      const cardWidth = cards[0]?.offsetWidth ?? rail.clientWidth * 0.45;
      const stops = [0];
      for (const card of cards.slice(1)) {
        const target = Math.round(card.offsetLeft);
        if (target > stops[stops.length - 1] + 24 && maxScroll - target > cardWidth * 0.45) stops.push(target);
      }
      if (maxScroll - stops[stops.length - 1] > 8) stops.push(maxScroll);
      return stops;
    };
    const sync = () => {
      const maxScroll = Math.max(rail.scrollWidth - rail.clientWidth, 0);
      const canLeft = rail.scrollLeft > 4;
      const canRight = rail.scrollLeft < maxScroll - 4;
      const progress = maxScroll > 0 ? rail.scrollLeft / maxScroll : 0;
      prevBtns.forEach((b) => { b.disabled = !canLeft; });
      nextBtns.forEach((b) => { b.disabled = !canRight; });
      if (fadeLeft) fadeLeft.dataset.visible = canLeft ? "true" : "false";
      if (fadeRight) fadeRight.dataset.visible = canRight ? "true" : "false";
      if (progressBar) progressBar.style.transform = "translateX(" + (progress * 150).toFixed(1) + "%)";
    };
    const scrollByDir = (dir) => {
      const stops = getStops();
      const current = rail.scrollLeft;
      const target = dir === 1
        ? (stops.find((pos) => pos > current + 8) ?? stops[stops.length - 1])
        : ([...stops].reverse().find((pos) => pos < current - 8) ?? 0);
      rail.scrollTo({ left: target, behavior: "smooth" });
    };
    prevBtns.forEach((b) => b.addEventListener("click", () => scrollByDir(-1)));
    nextBtns.forEach((b) => b.addEventListener("click", () => scrollByDir(1)));
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    sync();
  }
}`;

export function FeaturedPapersRail({
  spotlights,
  totalPublications
}: FeaturedPapersRailProps) {
  if (spotlights.length === 0) {
    return null;
  }

  const allPublicationsHref = staticPageHref("/publications");

  return (
    <section
      data-papers-rail-section=""
      className="border-b border-line bg-white py-14 sm:py-18 lg:py-20"
    >
      <div className="page-shell">
        {/* Section Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 lg:mb-10">
          <h2 className="display-title text-[clamp(1.85rem,2.6vw,2.5rem)] font-normal leading-[1.12] tracking-[-0.022em] text-ink">
            Featured publications
          </h2>

          <a href={allPublicationsHref} className="editorial-link group shrink-0">
            <span>View all publications</span>
            <ArrowRight
              aria-hidden="true"
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        {/* Horizontal Scroll Rail with Prominent Flanking Arrows */}
        <div className="relative">
          {/* Left Floating Arrow */}
          <button
            type="button"
            data-rail-prev=""
            disabled
            aria-label="Scroll featured publications left"
            className="absolute top-[clamp(112px,10.2vw,160px)] left-2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-white text-ink opacity-100 shadow-[0_10px_28px_-6px_rgba(23,25,23,0.24)] transition-all duration-200 hover:scale-105 hover:border-fudan/45 hover:text-fudan active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fudan disabled:pointer-events-none disabled:scale-95 disabled:opacity-0 md:inline-flex lg:size-12 xl:-left-5"
          >
            <ChevronLeft aria-hidden="true" size={22} strokeWidth={1.95} />
          </button>

          {/* Right Floating Arrow */}
          <button
            type="button"
            data-rail-next=""
            disabled
            aria-label="Scroll featured publications right"
            className="absolute top-[clamp(112px,10.2vw,160px)] right-2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-white text-ink opacity-100 shadow-[0_10px_28px_-6px_rgba(23,25,23,0.24)] transition-all duration-200 hover:scale-105 hover:border-fudan/45 hover:text-fudan active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fudan disabled:pointer-events-none disabled:scale-95 disabled:opacity-0 md:inline-flex lg:size-12 xl:-right-5"
          >
            <ChevronRight aria-hidden="true" size={22} strokeWidth={1.95} />
          </button>

          {/* Subtle Side Edge Fades */}
          <div
            data-rail-fade="left"
            data-visible="false"
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-16 bg-gradient-to-r from-white via-white/65 to-transparent data-[visible=true]:md:block"
          />
          <div
            data-rail-fade="right"
            data-visible="false"
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-20 bg-gradient-to-l from-white via-white/70 to-transparent data-[visible=true]:md:block"
          />

          <div
            data-papers-rail=""
            className="no-scrollbar flex snap-x snap-proximity items-stretch gap-6 overflow-x-auto pb-2 sm:gap-7 lg:gap-9"
          >
            {spotlights.map((spotlight, index) => {
              const publication = spotlight.publication;
              const href = withBasePath(publicationHref(publication));
              const isExternal = href.startsWith("http");

              return (
                <article
                  key={`${publication.title}-rail-${index}`}
                  data-rail-card=""
                  className="group relative flex w-[82vw] shrink-0 snap-start flex-col focus-within:outline-none sm:w-[68vw] md:w-[calc((100%-1.75rem)/2.16)] lg:w-[calc((100%-2.25rem)/2.24)]"
                >
                  <figure
                    className="relative aspect-[2.05/1] w-full overflow-hidden rounded-xl border border-line bg-white transition-[border-color,box-shadow] duration-300 ease-out group-hover:border-ink/20 group-hover:shadow-soft group-focus-within:ring-2 group-focus-within:ring-fudan"
                    aria-label={`Representative figure for ${publication.title}`}
                  >
                    <div className="absolute inset-0 p-3.5 sm:p-4">
                      <SiteImage
                        src={spotlight.image}
                        alt={`Representative figure for ${publication.title}`}
                        loading="lazy"
                        sizes="(min-width: 1280px) 680px, (min-width: 768px) 46vw, 88vw"
                        className="h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.018]"
                      />
                    </div>
                  </figure>

                  <div className="mt-4 flex flex-1 flex-col">
                    {/* Unified venue (sans) + year + read cue row aligned directly under every figure */}
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-[13.5px] leading-snug sm:text-[14px]">
                        <span className="font-medium text-fudan">
                          {publication.venue}
                        </span>
                        <span aria-hidden="true" className="text-ink/25">
                          ·
                        </span>
                        <span className="tabular-nums text-muted">
                          {publication.year}
                        </span>
                      </p>

                      <span
                        aria-hidden="true"
                        className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink/75 transition-colors duration-200 group-hover:text-fudan"
                      >
                        <span>Read paper</span>
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>

                    <h3 className="display-title mt-1.5 line-clamp-2 text-[clamp(1.12rem,1.32vw,1.34rem)] font-normal leading-[1.26] tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-fudan">
                      <a
                        href={href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noreferrer" : undefined}
                        className="after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {publication.title}
                      </a>
                    </h3>
                  </div>
                </article>
              );
            })}

            {/* End-of-Rail "View all publications" Archive Card */}
            <a
              href={allPublicationsHref}
              className="group flex w-[70vw] shrink-0 snap-end flex-col justify-between rounded-xl border border-line bg-alabaster/75 p-7 transition-[border-color,background-color,box-shadow] duration-300 ease-out hover:border-fudan/35 hover:bg-alabaster hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fudan sm:w-[290px] lg:w-[310px] lg:p-8"
            >
              <div>
                <p className="text-xs font-medium tracking-[0.02em] text-fudan">
                  Full archive
                </p>
                <p className="mt-1.5 text-xs tabular-nums text-muted">
                  {totalPublications} publications
                </p>
              </div>

              <div className="my-8">
                <h3 className="display-title text-[1.55rem] font-normal leading-[1.18] tracking-[-0.02em] text-ink transition-colors duration-200 group-hover:text-fudan lg:text-[1.75rem]">
                  View all publications
                </h3>
                <p className="mt-3 text-[13.5px] leading-[1.64] text-muted">
                  Explore our complete list of highlighted papers, peer-reviewed articles, and preprints by year.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-5">
                <span className="text-[13px] font-medium text-ink transition-colors group-hover:text-fudan">
                  Open full list
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-fudan"
                >
                  <ArrowRight size={16} />
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Bottom Progress Rail + Mobile Arrows */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="h-[2px] w-36 overflow-hidden rounded-full bg-ink/10 sm:w-44">
            <div
              data-rail-progress=""
              className="h-full rounded-full bg-fudan transition-transform duration-150 ease-out"
              style={{
                width: "40%",
                transform: "translateX(0.0%)"
              }}
            />
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              data-rail-prev=""
              disabled
              aria-label="Scroll featured publications left"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink/35 hover:text-fudan disabled:opacity-35"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button
              type="button"
              data-rail-next=""
              disabled
              aria-label="Scroll featured publications right"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink/35 hover:text-fudan disabled:opacity-35"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: featuredRailScript }} />
    </section>
  );
}
