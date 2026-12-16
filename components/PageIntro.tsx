import type { ReactNode } from "react";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export function PageIntro({ eyebrow, title, description, action }: PageIntroProps) {
  return (
    <section className="border-b border-line bg-alabaster">
      <div className="reading-shell py-10 sm:py-12 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-fudan">{eyebrow}</p>
          {action}
        </div>
        <h1 className="display-title mt-2 max-w-4xl text-[clamp(2.15rem,3.4vw,3.2rem)] font-normal leading-[1.08] tracking-[-0.026em] text-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-3.5 max-w-[46rem] text-[15px] leading-[1.7] text-muted sm:text-base [text-wrap:pretty]">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
