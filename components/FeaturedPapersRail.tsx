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
        <span className={isLabMember ? "font-medium text-ink" : undefined}>{author}</span>
        {labels ? <span className="ml-0.5 font-medium text-fudan">{labels}</span> : null}
      </span>
    );
  });
}

export function FeaturedPapersRail({ labMemberNames, spotlights }: FeaturedPapersRailProps) {
  if (spotlights.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-line bg-white py-16 sm:py-20 lg:py-24">
      <div className="page-shell">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5 lg:mb-12">
          <h2 className="display-title text-[clamp(1.85rem,2.6vw,2.5rem)] font-normal leading-[1.12] tracking-[-0.022em] text-ink">
            Featured publications
          </h2>
          <a
            href={staticPageHref("/publications")}
            className="editorial-link group shrink-0"
          >
            <span>View all publications</span>
            <ArrowRight
              aria-hidden="true"
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <div className="featured-papers-list">
          {spotlights.map((spotlight, index) => {
            const publication = spotlight.publication;
            const href = withBasePath(publicationHref(publication));
            const isExternal = href.startsWith("http");

            return (
              <article
                key={`${publication.title}-${index}`}
                data-paper-card
                className="featured-paper-item group relative focus-within:outline-none"
              >
                <figure
                  className="featured-paper-figure relative aspect-[2.15/1] w-full overflow-hidden rounded-xl border border-line bg-white transition-[border-color,box-shadow] duration-300 ease-out group-hover:border-ink/20 group-hover:shadow-soft group-focus-within:ring-2 group-focus-within:ring-fudan"
                  aria-label={`Representative figure for ${publication.title}`}
                >
                  <div className="absolute inset-0 p-3.5 sm:p-5">
                    <SiteImage
                      src={spotlight.image}
                      alt={`Representative figure for ${publication.title}`}
                      fetchPriority="low"
                      sizes="(min-width: 1280px) 760px, (min-width: 768px) 52vw, 94vw"
                      className="h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.018]"
                    />
                  </div>
                </figure>

                <div className="featured-paper-body flex flex-col">
                  <p className="flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="font-medium text-fudan">{publication.venue}</span>
                    <span aria-hidden="true" className="text-ink/25">
                      ·
                    </span>
                    <span className="tabular-nums text-muted">{publication.year}</span>
                  </p>

                  <h3 className="featured-paper-title display-title mt-3 font-normal leading-[1.2] tracking-[-0.018em] text-ink transition-colors duration-200 group-hover:text-fudan">
                    <a
                      href={href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noreferrer" : undefined}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {publication.title}
                    </a>
                  </h3>

                  <p className="mt-3 line-clamp-3 text-[13.5px] leading-[1.64] text-muted">
                    {renderAuthors(publication, labMemberNames)}
                  </p>

                  <div className="mt-auto pt-5">
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink/85 transition-colors duration-200 group-hover:text-fudan"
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
      </div>
    </section>
  );
}
