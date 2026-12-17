import { ArrowRight, Mail } from "lucide-react";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { optimize } from "svgo";
import { FavoriteMolecule, MoleculeDialog } from "@/components/FavoriteMolecule";
import { PageIntro } from "@/components/PageIntro";
import { PersonAvatar } from "@/components/PersonAvatar";
import { ProfileLinkIcon } from "@/components/ProfileLinkIcon";
import { SiteImage } from "@/components/SiteImage";
import { members, type Member, type ProfileEntry, type ProfileLink } from "@/lib/content";
import { staticPageHref } from "@/lib/site-paths";

type MoleculePreviews = Record<string, string>;

// Embed only the structures used on this page so the first hover needs no network request.
export async function getStaticProps() {
  const previews: MoleculePreviews = {};
  for (const member of members) {
    const src = member.favoriteMolecule?.structure;
    if (!src?.startsWith("/images/molecules/") || !src.endsWith(".svg") || previews[src]) continue;
    const svg = await readFile(path.join(process.cwd(), "public", src), "utf8");
    previews[src] = "data:image/svg+xml," + encodeURIComponent(optimize(svg).data);
  }
  return { props: { previews } };
}

function compactJoinedLabel(member: Member) {
  if (member.joinedLabel) {
    return member.joinedLabel.replace("Incoming Master's Student (", "Incoming · ").replace(/\)$/, "");
  }
  if (!member.joinedDate) return null;
  const shortened = member.joinedDate
    .replace("September", "Sep")
    .replace("October", "Oct")
    .replace("November", "Nov")
    .replace("December", "Dec")
    .replace("January", "Jan")
    .replace("February", "Feb")
    .replace("August", "Aug");
  return `Joined ${shortened}`;
}

function graduateRoleLabel(member: Member) {
  if (member.group === "PhD Students") return "PhD Student";
  if (member.joinedLabel?.startsWith("Incoming")) return "Incoming Master's";
  return "Master's Student";
}

function PiContactLinks({
  email,
  links
}: {
  email?: string;
  links?: ProfileLink[];
}) {
  if (!email && !links?.length) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
      {email ? (
        <a
          href={`mailto:${email}`}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition-colors hover:text-fudan"
        >
          <Mail aria-hidden="true" size={14} className="text-fudan/80" />
          {email}
        </a>
      ) : null}
      {links?.slice(0, 4).map((link) => {
        const isInternal = link.href.startsWith("/");
        return (
          <a
            key={link.href}
            href={staticPageHref(link.href)}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition-colors hover:text-fudan"
          >
            {!isInternal ? <ProfileLinkIcon label={link.label} /> : null}
            {link.label}
          </a>
        );
      })}
    </div>
  );
}

function CareerSummary({ entries }: { entries?: ProfileEntry[] }) {
  if (!entries?.length) return null;

  return (
    <div className="grid gap-3.5 border-l border-line pl-6 text-left">
      {entries.map((entry) => (
        <article key={`${entry.period}-${entry.institution}`}>
          <p className="text-xs font-medium tabular-nums text-muted">{entry.period}</p>
          <p className="mt-0.5 text-[14px] leading-5">
            <span className="font-medium text-ink">{entry.title}</span>
            <span className="text-muted">, {entry.institution}</span>
          </p>
        </article>
      ))}
    </div>
  );
}

function PrincipalInvestigatorBand({
  member,
  previews
}: {
  member: Member;
  previews: MoleculePreviews;
}) {
  return (
    <section>
      <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
        Principal Investigator
      </h2>
      <article className="mt-7 grid items-center gap-8 sm:grid-cols-[13.75rem_minmax(0,1fr)] lg:grid-cols-[13.75rem_19.5rem_minmax(0,1fr)] lg:gap-10">
        <div className="flex justify-center sm:justify-start">
          <PersonAvatar name={member.name} image={member.image} size="portraitLg" priority />
        </div>

        <div className="flex min-w-0 flex-col items-center text-center sm:items-start sm:text-left">
          <h3 className="display-title text-[1.7rem] font-normal leading-tight tracking-[-0.016em] text-ink">
            {member.name}
            {member.chineseName ? (
              <span lang="zh-Hans" className="font-cjk ml-2.5 text-[1.1rem] font-normal text-muted">
                {member.chineseName}
              </span>
            ) : null}
          </h3>
          {member.role ? (
            <p className="mt-2 text-sm text-muted">{member.role}</p>
          ) : null}
          {member.favoriteMolecule ? (
            <div className="mt-3.5">
              <FavoriteMolecule
                molecule={member.favoriteMolecule}
                owner={member.name}
                preview={previews[member.favoriteMolecule.structure]}
                popoverAlign="left"
              />
            </div>
          ) : null}
          <PiContactLinks email={member.email} links={member.links} />
          {member.profileHref ? (
            <a
              href={staticPageHref(member.profileHref)}
              className="editorial-link group mt-6 shrink-0"
            >
              <span>View full profile</span>
              <ArrowRight
                aria-hidden="true"
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </a>
          ) : null}
        </div>

        {member.careerSummary?.length ? (
          <div className="sm:col-span-2 lg:col-span-1">
            <CareerSummary entries={member.careerSummary} />
          </div>
        ) : null}
      </article>
    </section>
  );
}

function PortraitGridCard({
  member,
  previews,
  showGraduateRole = false
}: {
  member: Member;
  previews: MoleculePreviews;
  showGraduateRole?: boolean;
}) {
  const joinedText = compactJoinedLabel(member);
  const roleLabel = showGraduateRole ? graduateRoleLabel(member) : null;
  const subDate =
    showGraduateRole && member.joinedLabel?.startsWith("Incoming")
      ? member.joinedLabel.match(/\(([^)]+)\)/)?.[1] ?? joinedText
      : joinedText;

  return (
    <article className="flex flex-col">
      <div className="relative aspect-[5/6] w-full overflow-hidden rounded-xl border border-line bg-paper">
        {member.image ? (
          <SiteImage
            src={member.image}
            alt={`${member.name} profile photo`}
            loading="lazy"
            sizes="(min-width: 1024px) 272px, (min-width: 640px) 44vw, 90vw"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="display-title text-[1.28rem] font-normal leading-snug tracking-[-0.015em] text-ink">
          {member.name}
          {member.chineseName ? (
            <span lang="zh-Hans" className="font-cjk ml-2 text-[0.95rem] font-normal text-muted">
              {member.chineseName}
            </span>
          ) : null}
        </h3>

        {roleLabel || subDate ? (
          <p className="mt-1 text-[12.5px] leading-snug text-muted">
            {roleLabel ? <span className="font-medium text-fudan">{roleLabel}</span> : null}
            {roleLabel && subDate ? <span className="mx-1.5 text-ink/25">·</span> : null}
            {subDate ? <span>{subDate}</span> : null}
          </p>
        ) : null}

        {member.bio ? (
          <p className="mt-3 text-[13.5px] leading-[1.64] text-muted [text-wrap:pretty]">
            {member.bio}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col items-start gap-2.5 pt-4">
          {member.favoriteMolecule ? (
            <FavoriteMolecule
              molecule={member.favoriteMolecule}
              owner={member.name}
              preview={previews[member.favoriteMolecule.structure]}
              popoverAlign="left"
            />
          ) : null}
          {member.email ? (
            <a
              href={`mailto:${member.email}`}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition-colors hover:text-fudan"
            >
              <Mail aria-hidden="true" size={13} className="shrink-0 text-fudan/75" />
              <span className="truncate">{member.email}</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function MembersPage({ previews }: { previews: MoleculePreviews }) {
  const piMembers = members.filter((member) => member.group === "Principal Investigator");
  const postdocs = members.filter((member) => !member.isOpenPosition && member.group === "Postdocs");
  const researchers = members.filter((member) => !member.isOpenPosition && member.group === "Researchers");
  const graduateStudents = members.filter(
    (member) => !member.isOpenPosition && (member.group === "PhD Students" || member.group === "Master's Students")
  );
  const undergraduateStudents = members.filter(
    (member) => !member.isOpenPosition && member.group === "Undergraduate Students"
  );
  const alumni = members.filter((member) => !member.isOpenPosition && member.group === "Alumni");

  return (
    <>
      <PageIntro
        eyebrow="Our Team"
        title="All Members"
        description="We aim to build a diverse group of researchers working across metabolomics/exposomics, computation, and biochemistry."
      />

      <section className="reading-shell pb-16 pt-10 lg:pb-20 lg:pt-12">
        <div className="grid gap-14 lg:gap-16">
          {piMembers.map((member) => (
            <div key={member.name} className="border-b border-line pb-12 lg:pb-14">
              <PrincipalInvestigatorBand member={member} previews={previews} />
            </div>
          ))}

          {postdocs.length > 0 ? (
            <section>
              <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
                Postdoctoral Fellows
              </h2>
              <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
                {postdocs.map((member) => (
                  <PortraitGridCard key={member.name} member={member} previews={previews} />
                ))}
              </div>
            </section>
          ) : null}

          {researchers.length > 0 ? (
            <section>
              <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
                Researchers
              </h2>
              <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
                {researchers.map((member) => (
                  <PortraitGridCard key={member.name} member={member} previews={previews} />
                ))}
              </div>
            </section>
          ) : null}

          {graduateStudents.length > 0 ? (
            <section>
              <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
                Graduate Students
              </h2>
              <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
                {graduateStudents.map((member) => (
                  <PortraitGridCard
                    key={member.name}
                    member={member}
                    previews={previews}
                    showGraduateRole
                  />
                ))}
              </div>
            </section>
          ) : null}

          {undergraduateStudents.length > 0 ? (
            <section>
              <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
                Undergraduate Students
              </h2>
              <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
                {undergraduateStudents.map((member) => (
                  <PortraitGridCard
                    key={member.name}
                    member={member}
                    previews={previews}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {alumni.length > 0 ? (
            <section>
              <h2 className="display-title text-[clamp(1.55rem,2vw,1.9rem)] font-normal tracking-[-0.018em] text-ink">
                Alumni
              </h2>
              <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
                {alumni.map((member) => (
                  <PortraitGridCard
                    key={member.name}
                    member={member}
                    previews={previews}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </section>

      <section className="border-t border-line bg-alabaster py-14 sm:py-16">
        <div className="reading-shell flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end lg:gap-16">
          <div className="max-w-[42rem]">
            <p className="text-[13px] font-medium text-fudan">Open Positions</p>
            <h2 className="display-title mt-1.5 text-[clamp(1.7rem,2.3vw,2.25rem)] font-normal leading-[1.14] tracking-[-0.02em] text-ink">
              Postdocs &amp; Prospective Students
            </h2>
            <p className="mt-3 text-[15px] leading-[1.72] text-muted [text-wrap:pretty]">
              We are actively recruiting postdoctoral fellows, graduate students, undergraduates, and research assistants excited about mass spectrometry informatics, metabolomics data mining, and xenobiotic metabolism.
            </p>
          </div>
          <a href={staticPageHref("/contact")} className="action-pill group shrink-0">
            <span>How to apply</span>
            <ArrowRight
              aria-hidden="true"
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </section>

      <MoleculeDialog />
    </>
  );
}

export const config = { runtime: "nodejs", unstable_runtimeJS: false };
