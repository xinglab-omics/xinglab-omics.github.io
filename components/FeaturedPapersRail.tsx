import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteImage } from "@/components/SiteImage";
import type { PaperSpotlight, Publication } from "@/lib/content";
import { staticPageHref, withBasePath } from "@/lib/site-paths";

type FeaturedPapersRailProps = {
  labMemberNames: string[];
  spotlights: PaperSpotlight[];
};

function publicationHref(publication: Publication) {
  if (publication.url) {
    return publication.url;
  }

  return staticPageHref("/publications");
}

function authorLabels(publication: Publication, author: string) {
  const labels = [];

  if (publication.coFirstAuthors?.some((name) => author.includes(name))) {
    labels.push("†");
  }

  if (publication.correspondingAuthors?.some((name) => author.includes(name))) {
    labels.push("*");
  }

  return labels.join("");
}

function renderAuthors(publication: Publication, labMemberNames: string[]) {
  return publication.authors.split(", ").map((author, index) => {
    const labels = authorLabels(publication, author);
    const isLabMember = labMemberNames.some((name) => author.includes(name));

    return (
      <span key={`${publication.title}-${author}-${index}`}>
        {index > 0 ? ", " : null}
        <span className={isLabMember ? "font-semibold text-ink" : undefined}>{author}</span>
        {labels ? <span className="ml-0.5 font-semibold text-fudan">{labels}</span> : null}
      </span>
    );
  });
}

export function FeaturedPapersRail({ labMemberNames, spotlights }: FeaturedPapersRailProps) {
  if (spotlights.length === 0) {
    return null;
  }

  const gridClass =
    spotlights.length === 1
      ? "grid gap-5"
      : spotlights.length === 3
        ? "grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        : "grid gap-5 md:grid-cols-2";

  return (
    <section className="mx-auto max-w-7xl px-5 pb-3 pt-6 sm:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">Featured Lab Papers</p>
        <a
          href={staticPageHref("/publications")}
          className="editorial-link group shrink-0"
        >
          <span>View all publications</span>
          <ArrowRight aria-hidden="true" size={14} className="transition group-hover:translate-x-1" />
        </a>
      </div>

      <div className={gridClass}>
        {spotlights.map((spotlight, index) => {
          const publication = spotlight.publication;
          const href = withBasePath(publicationHref(publication));
          const isExternal = href.startsWith("http");
          const numberLabel = String(index + 1).padStart(2, "0");

          return (
            <article
              key={`${publication.title}-${index}`}
              data-paper-card
              className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-sm transition-[border-color,box-shadow] duration-200 ease-out hover:border-fudan/35 hover:shadow-md focus-within:ring-2 focus-within:ring-fudan focus-within:ring-offset-2"
            >
              <figure
                className="relative h-44 overflow-hidden border-b border-line/80 bg-white sm:h-48 lg:h-[220px]"
                aria-label={`Representative figure for ${publication.title}`}
              >
                <div className="absolute inset-0 p-3 sm:p-3.5">
                  <SiteImage
                    src={spotlight.image}
                    alt={`Representative figure for ${publication.title}`}
                    fetchPriority="low"
                    sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 92vw"
                    className="h-full w-full object-contain transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.015]"
                  />
                </div>
              </figure>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="shrink-0 text-xs font-semibold tabular-nums tracking-[0.08em] text-fudan">
                    {numberLabel}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-line" />
                  <p className="shrink-0 text-xs font-semibold">
                    <span className="text-fudan">{publication.venue}</span>
                    <span className="tabular-nums text-muted">, {publication.year}</span>
                  </p>
                </div>

                <h2 className="mt-2.5 text-lg font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-fudan">
                  <a
                    href={href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noreferrer" : undefined}
                    className="after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {publication.title}
                  </a>
                </h2>

                <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                  {renderAuthors(publication, labMemberNames)}
                </p>

                <div className="mt-auto pt-3.5">
                  <span
                    aria-hidden="true"
                    className="editorial-link inline-flex items-center gap-1.5"
                  >
                    <span>Read paper</span>
                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
