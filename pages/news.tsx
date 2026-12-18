import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { SiteImage } from "@/components/SiteImage";
import { newsItemId, newsItems } from "@/lib/content";
import { staticPageHref } from "@/lib/site-paths";

function formatDate(date: string) {
  if (/^\d{4}-\d{2}$/.test(date)) {
    return new Intl.DateTimeFormat("en", {
      month: "long",
      year: "numeric"
    }).format(new Date(`${date}-01T00:00:00`));
  }

  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00`));
}

function itemYear(date: string) {
  return date.slice(0, 4);
}

const newsYears = Array.from(new Set(newsItems.map((item) => itemYear(item.date))));

NewsPage.metadata = {
  title: "News | Xing Lab",
  description:
    "Latest lab news, openings, publications, and awards from Xing Lab at Fudan University."
};

export default function NewsPage() {
  const leadImageItem = newsItems.slice(0, 2).find((item) => item.image);

  return (
    <>
      <PageIntro
        eyebrow="News"
        title="Lab Updates"
        description="News from the lab, including openings, publications, conferences, awards, and activities."
      />

      <section className="reading-shell grid gap-8 py-10 lg:grid-cols-[130px_minmax(0,1fr)] lg:gap-10 lg:py-12">
        <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Jump to
          </p>
          <nav
            aria-label="News years"
            className="mt-3 flex min-w-0 flex-wrap gap-1.5 lg:grid lg:gap-0.5 lg:border-l lg:border-line lg:pl-3"
          >
            {newsYears.map((year) => (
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

        <div className="min-w-0 space-y-8">
          {newsYears.map((year) => {
            const yearItems = newsItems.filter((item) => itemYear(item.date) === year);

            return (
              <section key={year} id={`year-${year}`} className="scroll-mt-28">
                <div className="mb-4 flex items-center gap-3">
                  <h2 className="text-sm font-semibold tabular-nums text-ink">{year}</h2>
                  <span className="h-px flex-1 bg-sage/50" />
                </div>

                <div className="grid gap-5">
                  {yearItems.map((item) => {
                    const hasSideImage = item.image && item.imageVariant === "side";
                    const image = item.image;
                    const loading = item === leadImageItem ? "eager" : "lazy";
                    const fetchPriority = item === leadImageItem ? "high" : undefined;
                    const isExternalLink = Boolean(item.link?.startsWith("http"));

                    return (
                      <article
                        id={newsItemId(item)}
                        key={`${item.date}-${item.title}`}
                        className={`scroll-mt-28 overflow-hidden rounded-xl border border-line bg-white ${
                          hasSideImage ? "grid gap-0 md:grid-cols-[240px_minmax(0,1fr)]" : ""
                        }`}
                      >
                        {image && item.imageVariant !== "side" ? (
                          <figure className="border-b border-line bg-paper/50 p-4 sm:p-5">
                            <SiteImage
                              src={image}
                              alt={item.title}
                              loading={loading}
                              fetchPriority={fetchPriority}
                              sizes="(min-width: 1280px) 1020px, (min-width: 640px) calc(100vw - 88px), calc(100vw - 64px)"
                              className="mx-auto max-h-[380px] w-auto max-w-full rounded-lg border border-line/70 object-contain"
                            />
                            {item.imageCaption ? (
                              <figcaption className="mt-2 text-right text-[11px] text-muted">
                                {item.imageCaption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ) : null}

                        {hasSideImage && image ? (
                          <figure className="flex flex-col items-center justify-center border-b border-line bg-paper/50 p-3 md:border-b-0 md:border-r md:p-3">
                            <SiteImage
                              src={image}
                              alt={item.title}
                              loading={loading}
                              fetchPriority={fetchPriority}
                              sizes="(min-width: 768px) 220px, (min-width: 640px) calc(100vw - 66px), calc(100vw - 42px)"
                              className="max-h-60 w-auto rounded-lg object-contain md:max-h-none md:w-full"
                            />
                            {item.imageCaption ? (
                              <figcaption className="mt-1.5 w-full text-right text-[11px] text-muted">
                                {item.imageCaption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ) : null}

                        <div className="p-6 sm:p-7">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-xs font-medium text-fudan">
                              {item.category}
                            </p>
                            <time className="text-xs font-medium tabular-nums text-muted" dateTime={item.date}>
                              {item.dateLabel ?? formatDate(item.date)}
                            </time>
                          </div>
                          <h3 className="display-title mt-2 text-[1.45rem] font-normal leading-snug tracking-[-0.016em] text-ink sm:text-[1.65rem]">
                            {item.title}
                          </h3>
                          <p className="mt-3 text-[15px] leading-[1.72] text-muted [text-wrap:pretty]">
                            {item.summary}
                          </p>
                          {item.link ? (
                            <a
                              href={isExternalLink ? item.link : staticPageHref(item.link)}
                              target={isExternalLink ? "_blank" : undefined}
                              rel={isExternalLink ? "noreferrer" : undefined}
                              className="editorial-link group mt-4"
                            >
                              <span>Read more</span>
                              {isExternalLink ? (
                                <ArrowUpRight
                                  aria-hidden="true"
                                  size={14}
                                  className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                              ) : (
                                <ArrowRight
                                  aria-hidden="true"
                                  size={14}
                                  className="transition group-hover:translate-x-1"
                                />
                              )}
                            </a>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
