import { ArrowUpRight } from "lucide-react";
import type { ResearchArea } from "@/lib/content";
import { staticPageHref } from "@/lib/site-paths";

type ResearchHighlightCardProps = {
  area: ResearchArea;
};

export function ResearchHighlightCard({ area }: ResearchHighlightCardProps) {
  return (
    <a
      href={staticPageHref(`/research#${area.slug}`)}
      className="group flex h-full flex-col border-t border-line pt-6 transition-colors duration-200 hover:border-fudan/70"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="display-title text-[clamp(1.25rem,1.45vw,1.45rem)] font-normal leading-[1.26] tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-fudan">
          {area.title}
        </h3>
        <ArrowUpRight
          aria-hidden="true"
          size={16}
          className="mt-1 shrink-0 text-muted/70 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fudan"
        />
      </div>
      <p className="mt-3 flex-1 text-[14.5px] leading-[1.68] text-muted [text-wrap:pretty]">
        {area.shortDescription}
      </p>
    </a>
  );
}
