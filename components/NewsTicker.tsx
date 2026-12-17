import { staticPageHref } from "@/lib/site-paths";
import { ArrowRight } from "lucide-react";

type NewsTickerProps = {
  items: { title: string; summary: string; dateLabel: string; href: string }[];
};

const newsTickerScript = `{
  const root = document.querySelector("[data-news-ticker]");
  if (root) {
    const slides = Array.from(root.querySelectorAll("[data-news-slide]"));
    const dots = Array.from(root.querySelectorAll("[data-news-dot]"));
    const dateEl = root.querySelector("[data-news-date]");
    if (slides.length > 1) {
      let idx = 0, paused = false, visible = false, timer;
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      const show = (next) => {
        idx = (next + slides.length) % slides.length;
        slides.forEach((el, i) => {
          const active = i === idx;
          el.setAttribute("aria-hidden", String(!active));
          el.classList.toggle("visible", active);
          el.classList.toggle("opacity-100", active);
          el.classList.toggle("pointer-events-none", !active);
          el.classList.toggle("invisible", !active);
          el.classList.toggle("opacity-0", !active);
          const link = el.querySelector("a");
          if (link) active ? link.removeAttribute("tabindex") : link.setAttribute("tabindex", "-1");
        });
        dots.forEach((btn, i) => {
          const active = i === idx;
          active ? btn.setAttribute("aria-current", "true") : btn.removeAttribute("aria-current");
          const pill = btn.firstElementChild;
          if (pill) {
            pill.classList.toggle("w-5", active);
            pill.classList.toggle("bg-fudan", active);
            pill.classList.toggle("w-1.5", !active);
            pill.classList.toggle("bg-ink/20", !active);
            pill.classList.toggle("group-hover:bg-ink/45", !active);
          }
        });
        if (dateEl) dateEl.textContent = slides[idx].dataset.date || "";
      };
      const syncTimer = () => {
        clearInterval(timer);
        if (visible && !paused && !document.hidden && !mq.matches) {
          timer = setInterval(() => show(idx + 1), 6000);
        }
      };
      dots.forEach((btn, i) => btn.addEventListener("click", () => { show(i); syncTimer(); }));
      root.addEventListener("mouseenter", () => { paused = true; syncTimer(); });
      root.addEventListener("mouseleave", () => { paused = false; syncTimer(); });
      root.addEventListener("focusin", () => { paused = true; syncTimer(); });
      root.addEventListener("focusout", (e) => {
        if (!root.contains(e.relatedTarget)) { paused = false; syncTimer(); }
      });
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncTimer();
      }).observe(root);
      mq.addEventListener("change", syncTimer);
      document.addEventListener("visibilitychange", syncTimer);
    }
  }
}`;

export function NewsTicker({ items }: NewsTickerProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      data-news-ticker=""
      className="border-y border-line bg-white"
      aria-label="Latest news"
    >
      <div className="page-shell grid gap-4 py-6 lg:grid-cols-[156px_minmax(0,1fr)_auto] lg:items-center lg:gap-8 lg:py-5">
        <div className="flex items-center gap-3 lg:block">
          <span className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-fudan">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-fudan" />
            <span>Latest news</span>
          </span>
          <p data-news-date="" className="whitespace-nowrap text-xs tabular-nums text-muted lg:mt-1">
            {items[0].dateLabel}
          </p>
        </div>

        <div className="grid min-w-0 items-start">
          {items.map((newsItem, index) => {
            const active = index === 0;
            return (
              <div
                key={newsItem.href}
                data-news-slide={index}
                data-date={newsItem.dateLabel}
                aria-hidden={!active}
                className={`col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${
                  active
                    ? "visible opacity-100"
                    : "pointer-events-none invisible opacity-0"
                }`}
              >
                <p className="text-[15.5px] font-medium leading-snug tracking-[-0.012em] text-ink">
                  <a
                    href={newsItem.href}
                    tabIndex={active ? undefined : -1}
                    className="transition-colors duration-200 hover:text-fudan"
                  >
                    {newsItem.title}
                  </a>
                </p>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
                  {newsItem.summary}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 lg:flex-col lg:items-end lg:justify-center lg:gap-2.5 lg:pt-0">
          <div className="flex items-center gap-1">
            {items.map((newsItem, index) => {
              const active = index === 0;
              return (
                <button
                  key={newsItem.href}
                  type="button"
                  data-news-dot={index}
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
      <script dangerouslySetInnerHTML={{ __html: newsTickerScript }} />
    </section>
  );
}
