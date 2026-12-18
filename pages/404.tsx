import { ArrowRight } from "lucide-react";
import { staticPageHref } from "@/lib/site-paths";

NotFoundPage.metadata = {
  title: "Page Not Found | Xing Lab",
  description: "The requested page could not be found on the Xing Lab website."
};

export default function NotFoundPage() {
  return (
    <section className="reading-shell py-24 sm:py-32">
      <p className="text-[13px] font-medium text-fudan">404</p>
      <h1 className="display-title mt-2 text-[clamp(2rem,3.2vw,3rem)] font-normal leading-[1.08] tracking-[-0.025em] text-ink">
        Page not found
      </h1>
      <p className="mt-4 max-w-[36rem] text-[15px] leading-[1.7] text-muted">
        The page you requested may have moved or no longer exists.
      </p>
      <a href={staticPageHref("/")} className="action-pill group mt-8">
        <span>Back to homepage</span>
        <ArrowRight
          aria-hidden="true"
          size={15}
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </a>
    </section>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
