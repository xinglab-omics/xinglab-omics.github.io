import { staticPageHref } from "@/lib/site-paths";
import { ArrowRight } from "lucide-react";
import { FeaturedPapersRail } from "@/components/FeaturedPapersRail";
import { HeroScrollAnimation } from "@/components/HeroScrollAnimation";
import { HeroArtwork } from "@/components/HeroArtwork";
import { NewsTicker } from "@/components/NewsTicker";
import { ResearchHighlightCard } from "@/components/ResearchHighlightCard";
import { ResearchIntroPanel } from "@/components/ResearchIntroPanel";
import {
  featuredPaperSpotlights,
  newsItemId,
  newsItems,
  publications,
  researchAreas,
  researchDirectionsIntro,
  researchDirectionsQuestion
} from "@/lib/content";

const heroTags = [
  "Mass spectrometry",
  "Metabolomics & exposomics",
  "Bioinformatics",
  "Data mining",
  "Machine learning"
];

const latestNewsItems = newsItems.slice(0, 4).map((item) => {
  const monthOnly = item.date.length === 7;
  const date = new Date(monthOnly ? `${item.date}-01T00:00:00Z` : `${item.date}T00:00:00Z`);
  const dateLabel =
    item.dateLabel ??
    date.toLocaleDateString("en", {
      month: "short",
      day: monthOnly ? undefined : "numeric",
      year: "numeric",
      timeZone: "UTC"
    });
  return {
    title: item.title,
    summary: item.summary,
    dateLabel,
    href: staticPageHref(`/news#${newsItemId(item)}`)
  };
});

export default function HomePage() {
  return (
    <>
      <section
        className="hero-section relative isolate overflow-hidden bg-paper"
        data-hero-scroll=""
      >
        {/* Subtle botanical radial atmosphere behind the right scientific artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(66% 86% at 76% 48%, rgba(88, 118, 108, 0.065) 0%, rgba(88, 118, 108, 0.015) 54%, transparent 80%)"
          }}
        />

        {/* Softly masked architectural dot grid — frames artwork without cluttering display type */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--color-sage) 24%, transparent) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(78% 88% at 72% 50%, #000 18%, rgba(0, 0, 0, 0.42) 58%, transparent 94%)",
            WebkitMaskImage:
              "radial-gradient(78% 88% at 72% 50%, #000 18%, rgba(0, 0, 0, 0.42) 58%, transparent 94%)"
          }}
        />

        {/* Soft porcelain legibility veil protecting left typography on desktop */}
        <div
          aria-hidden="true"
          className="hero-copy-veil pointer-events-none absolute inset-0 z-10 hidden lg:block"
        />

        <div className="page-shell hero-inner relative z-20 flex items-center pt-12 pb-6 sm:pt-14 sm:pb-8 lg:py-14">
          <div
            className="hero-copy min-w-0 will-change-transform"
            style={{
              opacity: "var(--hero-copy-opacity, 1)",
              transform: "translate3d(0, var(--hero-copy-y, 0px), 0)"
            }}
          >
            <h1 className="display-title hero-enter text-[clamp(2.6rem,4.45vw,4.55rem)] font-normal leading-[1.03] tracking-[-0.028em] text-ink">
              <span className="block md:whitespace-nowrap">
                Metabolomics{" "}
                <span className="italic text-fudan/90">&amp;</span>
              </span>
              <span className="mt-1 block md:whitespace-nowrap">
                Xenobiotic Metabolism
              </span>
            </h1>

            <p className="hero-enter-delay-1 mt-7 max-w-[33rem] text-[clamp(1.03rem,1.2vw,1.2rem)] leading-[1.64] tracking-[-0.01em] text-ink/75 [text-wrap:pretty]">
              We aim to map the full landscape of small molecules in our bodies, and understand how food, microbes, and the environment shape them.
            </p>

            <div className="hero-enter-delay-2 mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href={staticPageHref("/research")}
                className="action-pill group"
              >
                <span>Explore research</span>
                <ArrowRight
                  aria-hidden="true"
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={staticPageHref("/publications")}
                className="editorial-link group"
              >
                <span>Publications</span>
                <ArrowRight
                  aria-hidden="true"
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
            </div>

            <ul
              aria-label="Core disciplines"
              className="hero-enter-delay-2 mt-11 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 text-[12px] leading-relaxed text-muted min-[1380px]:gap-x-2.5"
            >
              {heroTags.map((tag, index) => (
                <li key={tag} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                  <span>{tag}</span>
                  {index < heroTags.length - 1 ? (
                    <span aria-hidden="true" className="hidden text-ink/25 min-[1380px]:inline">
                      ·
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Hero artwork stage (direct child of section so mix-blend-multiply composites seamlessly onto paper on both mobile and desktop) */}
        <HeroArtwork />
        <HeroScrollAnimation />
      </section>

      <NewsTicker items={latestNewsItems} />

      <FeaturedPapersRail
        spotlights={featuredPaperSpotlights}
        totalPublications={publications.length}
      />

      <section className="border-b border-line bg-alabaster py-14 sm:py-18 lg:py-20">
        <div className="page-shell">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 lg:mb-10">
            <h2 className="display-title text-[clamp(1.85rem,2.6vw,2.5rem)] font-normal leading-[1.12] tracking-[-0.022em] text-ink">
              Research directions
            </h2>

            <a href={staticPageHref("/research")} className="editorial-link group shrink-0">
              <span>Explore research</span>
              <ArrowRight
                aria-hidden="true"
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <ResearchIntroPanel
            intro={researchDirectionsIntro}
            question={researchDirectionsQuestion}
          />

          <div className="mt-14 grid gap-9 md:grid-cols-3 lg:mt-16 lg:gap-12">
            {researchAreas.map((area) => (
              <ResearchHighlightCard key={area.slug} area={area} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 sm:py-20 lg:py-24">
        <div className="page-shell flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end lg:gap-16">
          <div className="max-w-[40rem]">
            <h2 className="display-title text-[clamp(1.85rem,2.6vw,2.55rem)] font-normal leading-[1.12] tracking-[-0.024em] text-ink">
              Join Xing Lab
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.72] text-muted sm:text-base [text-wrap:pretty]">
              We welcome motivated students and researchers from all backgrounds to join us in exploring the metabolome and xenobiotic metabolism. Applicants with diverse experiences, perspectives, and skill sets are encouraged to apply.
            </p>
          </div>

          <a
            href={staticPageHref("/contact")}
            className="action-pill group shrink-0"
          >
            <span>View opportunities</span>
            <ArrowRight
              aria-hidden="true"
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </section>
    </>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
