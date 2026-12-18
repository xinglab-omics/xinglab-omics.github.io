import { Mail } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { PersonAvatar } from "@/components/PersonAvatar";
import { ProfileLinkIcon } from "@/components/ProfileLinkIcon";
import { piProfile } from "@/lib/content";
import type { ProfileEntry } from "@/lib/content";
import type { ProfileHonor } from "@/lib/content/types";

const subtleDetailLinkLabels = new Set(["Tao Huan", "Zhan Lu", "Feihe Huang"]);

function detailLinkClassName(label: string) {
  if (subtleDetailLinkLabels.has(label)) {
    return "font-medium text-muted underline decoration-line underline-offset-2 transition hover:text-fudan";
  }

  return "font-semibold text-fudan underline decoration-fudan/40 underline-offset-2 transition hover:text-ink";
}

function renderLinkedText(text: string, links: ProfileEntry["detailLinks"] = []) {
  if (links.length === 0) {
    return text;
  }

  const content = [];
  let cursor = 0;

  links.forEach((link) => {
    const index = text.indexOf(link.label, cursor);

    if (index === -1) {
      return;
    }

    if (index > cursor) {
      content.push(text.slice(cursor, index));
    }

    content.push(
      <a key={`${link.href}-${index}`} href={link.href} className={detailLinkClassName(link.label)}>
        {link.label}
      </a>
    );
    cursor = index + link.label.length;
  });

  if (cursor < text.length) {
    content.push(text.slice(cursor));
  }

  return content;
}

function renderEntryDetails(entry: ProfileEntry) {
  if (!entry.detail) {
    return entry.institution;
  }

  return (
    <>
      <span className="block">{entry.institution}</span>
      <span className="block">{renderLinkedText(entry.detail, entry.detailLinks)}</span>
    </>
  );
}

function renderServiceItem(item: string) {
  const servicePrefixes = ["Reviewer: ", "Editorial Board Member: "];
  const prefix = servicePrefixes.find((servicePrefix) => item.startsWith(servicePrefix));

  if (!prefix) {
    return item;
  }

  const journals = item
    .slice(prefix.length)
    .replace(", and ", ", ")
    .split(", ")
    .map((journal) => journal.trim())
    .filter(Boolean);

  return (
    <>
      <span className="block font-semibold text-ink">{prefix.trim()}</span>
      <span className="mt-1.5 block">
        {journals.map((journal, index) => (
          <span key={journal} className="inline-block whitespace-nowrap">
            {journal}
            {index < journals.length - 1 ? <span className="mx-2.5 text-line">|</span> : null}
          </span>
        ))}
      </span>
    </>
  );
}

ShipeiXingPage.metadata = {
  title: "Shipei Xing | Xing Lab",
  description:
    "Biography, appointments, education, honors, and academic service of Shipei Xing, Assistant Professor at Fudan University."
};

export default function ShipeiXingPage() {
  const experienceAndEducation = [...piProfile.experience, ...piProfile.education];
  const serviceItems = piProfile.service.map((item) => ({
    item,
    content: renderServiceItem(item)
  }));
  const honors: ProfileHonor[] = piProfile.honors;
  const hasBio = Boolean(piProfile.bio);

  return (
    <>
      <PageIntro
        eyebrow="Principal Investigator"
        title={piProfile.name}
        description={piProfile.title}
      />

      <section className="reading-shell grid gap-8 py-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:py-12">
        <aside className="rounded-xl border border-line bg-white p-6 lg:sticky lg:top-28">
          <div className="flex items-center gap-5 lg:flex-col lg:items-start lg:gap-5">
            <PersonAvatar name={piProfile.name} image={piProfile.image} size="portraitCard" priority />
            <div className="min-w-0">
              <h2 className="display-title text-[1.6rem] font-normal tracking-[-0.016em] text-ink">
                {piProfile.name}
                {piProfile.chineseName ? (
                  <span lang="zh-Hans" className="font-cjk ml-2.5 text-lg font-normal text-muted">
                    {piProfile.chineseName}
                  </span>
                ) : null}
              </h2>
              <p className="mt-1 text-xs font-medium leading-5 text-muted">
                Assistant Professor, Fudan University
              </p>
            </div>
          </div>

          <nav
            aria-label="Profile links"
            className="mt-5 grid gap-2.5 border-t border-line pt-5 text-sm"
          >
            <a
              href={`mailto:${piProfile.email}`}
              className="inline-flex items-center gap-2.5 font-medium text-muted transition-colors hover:text-fudan"
            >
              <Mail aria-hidden="true" size={15} className="shrink-0 text-fudan/80" />
              <span className="break-all">{piProfile.email}</span>
            </a>
            {piProfile.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-2.5 font-medium text-muted transition-colors hover:text-fudan"
              >
                <ProfileLinkIcon label={link.label} />
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <div className="grid min-w-0 gap-6">
          {hasBio ? (
            <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
              <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.7rem]">
                Biography
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted sm:text-[15.5px] sm:leading-[1.74] [text-wrap:pretty]">
                {piProfile.bio}
              </p>
            </section>
          ) : null}

          <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
            <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.7rem]">
              Appointments &amp; Education
            </h2>
            <div className="mt-6 grid gap-5">
              {experienceAndEducation.map((entry) => (
                <article key={`${entry.period}-${entry.institution}`} className="border-l-2 border-fudan/80 pl-4">
                  <p className="text-sm font-medium text-ink">
                    <span className="tabular-nums">{entry.period}</span>
                    <span className="mx-2 text-line">|</span>
                    <span className="text-ink">{entry.title}</span>
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted">{renderEntryDetails(entry)}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
            <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.7rem]">
              Selected Honors &amp; Awards
            </h2>
            <ul className="mt-5 divide-y divide-line/80 text-sm leading-6 text-muted">
              {honors.map((honor) => (
                <li
                  key={`${honor.year}-${honor.title}`}
                  className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="font-medium tabular-nums text-fudan">{honor.year}</span>
                  <span className={honor.highlight ? "font-medium text-ink" : undefined}>
                    <span className="block text-ink/90">{honor.title}</span>
                    {honor.chineseTitle ? (
                      <span lang="zh-Hans" className="font-cjk mt-0.5 block text-muted">
                        {honor.chineseTitle}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
            <h2 className="display-title border-b border-line pb-3.5 text-[1.5rem] font-normal tracking-[-0.018em] text-ink sm:text-[1.7rem]">
              Service
            </h2>
            <ul
              className={`${serviceItems.length > 1 ? "guide-bullets " : ""}mt-5 grid gap-3.5 text-sm leading-6 text-muted`}
            >
              {serviceItems.map(({ item, content }) => (
                <li key={item}>{content}</li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
