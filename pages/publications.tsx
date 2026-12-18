import { Fragment, type ReactNode } from "react";
import { PageIntro } from "@/components/PageIntro";
import { members, piProfile, publications, type Publication } from "@/lib/content";

const publicationYears = Array.from(new Set(publications.map((publication) => publication.year)));
const publicationOrder = new Map(publications.map((publication, index) => [publication.title, index]));
const googleScholarLink = piProfile.links.find((link) => link.label === "Google Scholar");
const labMemberNames = members.filter((member) => !member.isOpenPosition).map((member) => member.name);
const highlightedPublicationOrder = new Map([
  ["BUDDY: molecular formula discovery via bottom-up MS/MS interrogation", 0],
  ["Navigating the conjugated metabolome", 1],
  ["Charting the undiscovered metabolome with synthetic multiplexing implicates ibuprofen-carnitine in myotoxicity", 2],
  ["Structural annotation of full-scan MS data: A unified solution for LC-MS and MS imaging analyses", 3]
]);
const highlightedPublications = publications
  .filter((publication) => publication.highlighted)
  .sort((a, b) => {
    const priorityA = highlightedPublicationOrder.get(a.title);
    const priorityB = highlightedPublicationOrder.get(b.title);

    if (priorityA !== undefined || priorityB !== undefined) {
      if (priorityA === undefined) {
        return 1;
      }

      if (priorityB === undefined) {
        return -1;
      }

      return priorityA - priorityB;
    }

    if (a.year !== b.year) {
      return b.year - a.year;
    }

    return (publicationOrder.get(a.title) ?? 0) - (publicationOrder.get(b.title) ?? 0);
  });

const MAX_INLINE_AUTHORS = 10;

const authorToggleScript = `{
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-expand-authors], [data-collapse-authors]");
    if (!button) return;
    const container = button.closest("[data-authors-toggle]");
    if (!container) return;
    const shortEl = container.querySelector("[data-authors-short]");
    const fullEl = container.querySelector("[data-authors-full]");
    if (!shortEl || !fullEl) return;
    const expanding = button.hasAttribute("data-expand-authors");
    shortEl.hidden = expanding;
    fullEl.hidden = !expanding;
  });
}`;

function publicationId(publication: Publication) {
  return `publication-${publication.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

function publicationHref(publication: Publication) {
  if (publication.url) {
    return publication.url;
  }

  return `#${publicationId(publication)}`;
}

function renderAuthorLabels(publication: Publication, author: string) {
  const labels = [];

  if (publication.coFirstAuthors?.some((name) => author.includes(name))) {
    labels.push("†");
  }

  if (publication.correspondingAuthors?.some((name) => author.includes(name))) {
    labels.push("*");
  }

  if (labels.length === 0) {
    return null;
  }

  return (
    <sup className="ml-[1px] text-[0.7em] font-semibold leading-none text-fudan">
      {labels.join("")}
    </sup>
  );
}

function renderAuthorSegment(publication: Publication, author: string, key: string | number) {
  const isLabMember = labMemberNames.some((name) => author.includes(name));
  const labels = renderAuthorLabels(publication, author);

  if (!isLabMember && !labels) {
    return author;
  }

  return (
    <Fragment key={key}>
      {isLabMember ? <span className="font-semibold text-ink">{author}</span> : author}
      {labels}
    </Fragment>
  );
}

function renderAuthorList(publication: Publication, authorNames: string[]) {
  return authorNames.map((author, index) => (
    <Fragment key={`${index}-${author}`}>
      {index > 0 ? ", " : null}
      {renderAuthorSegment(publication, author, index)}
    </Fragment>
  ));
}

function renderAuthors(publication: Publication) {
  const authorNames = publication.authors.split(", ");

  if (authorNames.length <= MAX_INLINE_AUTHORS) {
    return renderAuthorList(publication, authorNames);
  }

  const keepIndices = new Set<number>([0, 1, 2, authorNames.length - 2, authorNames.length - 1]);
  authorNames.forEach((author, index) => {
    const isLabMember = labMemberNames.some((name) => author.includes(name));
    const isCoFirst = publication.coFirstAuthors?.some((name) => author.includes(name));
    const isCorresponding = publication.correspondingAuthors?.some((name) => author.includes(name));
    if (isLabMember || isCoFirst || isCorresponding) {
      keepIndices.add(index);
    }
  });

  const sortedIndices = Array.from(keepIndices).sort((a, b) => a - b);
  const hiddenCount = authorNames.length - sortedIndices.length;

  if (hiddenCount < 3) {
    return renderAuthorList(publication, authorNames);
  }

  const condensed: ReactNode[] = [];
  sortedIndices.forEach((authorIndex, position) => {
    if (position > 0) {
      const previousIndex = sortedIndices[position - 1];
      condensed.push(authorIndex - previousIndex > 1 ? ", …, " : ", ");
    }
    condensed.push(renderAuthorSegment(publication, authorNames[authorIndex], `condensed-${authorIndex}`));
  });

  return (
    <span data-authors-toggle="">
      <span data-authors-short="">
        {condensed}
        <button
          type="button"
          data-expand-authors=""
          aria-expanded="false"
          className="ml-1.5 inline-flex cursor-pointer items-center rounded-full border border-line bg-paper px-2 py-0.5 text-xs font-medium text-muted transition hover:border-fudan hover:text-fudan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fudan"
        >
          +{hiddenCount} more
        </button>
      </span>
      <span data-authors-full="" hidden>
        {renderAuthorList(publication, authorNames)}
        <button
          type="button"
          data-collapse-authors=""
          aria-expanded="true"
          className="ml-1.5 inline-flex cursor-pointer items-center rounded-full border border-line bg-paper px-2 py-0.5 text-xs font-medium text-muted transition hover:border-fudan hover:text-fudan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fudan"
        >
          Show fewer
        </button>
      </span>
    </span>
  );
}

function renderVenue(publication: Publication) {
  const [journal, rest = ""] = publication.venue.split(/([,;].*)/);

  return (
    <>
      <span className="font-medium text-fudan">{journal}</span>
      {rest}
      {publication.inPress ? ", in press" : null}
      {rest.endsWith(".") && !publication.inPress ? " " : ", "}
      <span className="tabular-nums">{publication.year}</span>
    </>
  );
}

PublicationsPage.metadata = {
  title: "Publications | Xing Lab",
  description:
    "Highlighted papers, peer-reviewed journal articles, and preprints from Xing Lab at Fudan University."
};

export default function PublicationsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Publications"
        title="All Publications"
        description={
          googleScholarLink ? (
            <>
              For citation metrics and profile updates, please see{" "}
              <a href={googleScholarLink.href} className="font-semibold text-fudan transition hover:text-ink">
                Shipei Xing&apos;s Google Scholar profile
              </a>
              .
            </>
          ) : undefined
        }
      />

      <section className="reading-shell grid gap-8 py-10 lg:grid-cols-[130px_minmax(0,1fr)] lg:gap-10 lg:py-12">
        <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Jump to
          </p>
          <nav
            aria-label="Publication sections"
            className="mt-3 flex min-w-0 flex-wrap gap-1.5 lg:grid lg:gap-0.5 lg:border-l lg:border-line lg:pl-3"
          >
            {highlightedPublications.length > 0 ? (
              <a
                href="#highlighted"
                className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-fudan transition hover:bg-white lg:-ml-3 lg:rounded-l-none lg:border-l-2 lg:border-fudan lg:pl-3 lg:hover:bg-transparent"
              >
                Highlighted
              </a>
            ) : null}
            {publicationYears.map((year) => (
              <a
                key={year}
                href={`#year-${year}`}
                className="rounded-md px-2.5 py-1.5 text-[13px] font-medium tabular-nums text-muted transition hover:bg-white hover:text-ink lg:-ml-3 lg:rounded-l-none lg:border-l-2 lg:border-transparent lg:pl-3 lg:hover:border-fudan/60 lg:hover:bg-transparent lg:hover:text-fudan"
              >
                {year}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <p className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-xl border border-line bg-white px-5 py-3.5 text-sm text-muted">
            <span className="font-medium text-ink">Labels:</span>
            <span className="inline-flex items-baseline gap-1.5">
              <sup className="text-[0.75em] font-semibold leading-none text-fudan">†</sup>
              <span>co-first authors</span>
            </span>
            <span aria-hidden="true" className="hidden text-line sm:inline">|</span>
            <span className="inline-flex items-baseline gap-1.5">
              <sup className="text-[0.75em] font-semibold leading-none text-fudan">*</sup>
              <span>corresponding author</span>
            </span>
          </p>

          {highlightedPublications.length > 0 ? (
            <section
              id="highlighted"
              className="mb-8 scroll-mt-28 overflow-hidden rounded-xl border border-line bg-white p-6 sm:p-7"
            >
              <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.65rem]">
                Highlighted papers
              </h2>
              <ol className="mt-5 divide-y divide-line">
                {highlightedPublications.map((publication, index) => (
                  <li
                    key={`highlighted-${publication.title}`}
                    className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline gap-2 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[2rem_minmax(0,1fr)]"
                  >
                    <span className="text-sm font-medium tabular-nums text-muted/80">{index + 1}.</span>
                    <div className="min-w-0">
                      {publication.url ? (
                        <a
                          href={publicationHref(publication)}
                          className="break-words text-[14.5px] font-medium leading-snug text-ink transition-colors hover:text-fudan"
                        >
                          {publication.title}
                        </a>
                      ) : (
                        <span className="break-words text-[14.5px] font-medium leading-snug text-ink">
                          {publication.title}
                        </span>
                      )}
                      <div className="mt-1.5 break-words text-[13.5px] leading-5 text-muted">{renderAuthors(publication)}</div>
                      <p className="mt-1 break-words text-[13.5px] leading-5 text-muted">{renderVenue(publication)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {publications.length > 0 ? (
            <section className="scroll-mt-28 overflow-hidden rounded-xl border border-line bg-white p-6 sm:p-7">
              <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.65rem]">
                All publications
              </h2>
              <div className="mt-6 space-y-7">
                {publicationYears.map((year) => {
                  const yearPublications = publications.filter((publication) => publication.year === year);

                  return (
                    <section key={year} id={`year-${year}`} className="scroll-mt-28">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-semibold tabular-nums text-ink">{year}</h3>
                        <span className="h-px flex-1 bg-sage/50" />
                      </div>
                      <ol className="publication-list mt-2 divide-y divide-line break-words text-sm leading-5 text-muted">
                        {yearPublications.map((publication) => {
                          const publicationIndex = publicationOrder.get(publication.title) ?? 0;
                          const publicationNumber = publications.length - publicationIndex;

                          return (
                            <li key={publication.title}>
                              <span className="font-medium tabular-nums text-muted/80">{`${publicationNumber}.`}</span>
                              <article id={publicationId(publication)}>
                                <div className="min-w-0">
                                  <h4 className="text-[14.5px] font-medium leading-snug text-ink">
                                    {publication.url ? (
                                      <a href={publicationHref(publication)} className="transition-colors hover:text-fudan">
                                        {publication.title}
                                      </a>
                                    ) : publication.title}
                                  </h4>
                                  <div className="mt-1.5 text-[13.5px]">{renderAuthors(publication)}</div>
                                  <p className="mt-1 text-[13.5px]">{renderVenue(publication)}</p>
                                </div>
                                {publication.inPress ? (
                                  <span className="w-fit shrink-0 rounded-full border border-fudan/25 bg-[color-mix(in_srgb,var(--color-fudan)_6%,white)] px-2.5 py-0.5 text-[11.5px] font-medium text-fudan">
                                    In press
                                  </span>
                                ) : publication.preprint ? (
                                  <span className="w-fit shrink-0 rounded-full border border-line bg-paper px-2.5 py-0.5 text-[11.5px] font-medium text-muted">
                                    Preprint
                                  </span>
                                ) : null}
                              </article>
                            </li>
                          );
                        })}
                      </ol>
                    </section>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className="rounded-xl border border-line bg-white p-8 text-center">
              <h2 className="display-title text-2xl font-normal tracking-[-0.015em] text-ink">Publications coming soon</h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted">
                This page is ready for journal articles and preprints once the publication record is added.
              </p>
            </div>
          )}
        </div>
      </section>

      <noscript>
        <style>{`[data-authors-short]{display:none}[data-authors-full]{display:inline!important}[data-collapse-authors]{display:none}`}</style>
      </noscript>
      <script dangerouslySetInnerHTML={{ __html: authorToggleScript }} />
    </>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
