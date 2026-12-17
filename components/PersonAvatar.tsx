import { SiteImage } from "@/components/SiteImage";

type PersonAvatarProps = {
  name: string;
  image?: string;
  priority?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "portrait" | "portraitLg" | "portraitCard";
};

const avatarSizes = {
  xs: { classes: "size-9 rounded-full text-xs", sizes: "36px" },
  sm: { classes: "size-14 rounded-full text-base", sizes: "56px" },
  md: { classes: "size-16 rounded-full text-lg", sizes: "64px" },
  lg: { classes: "size-24 rounded-full text-3xl", sizes: "96px" },
  xl: { classes: "size-32 rounded-full text-4xl", sizes: "128px" },
  portrait: { classes: "h-[182px] w-[152px] rounded-xl text-4xl", sizes: "160px" },
  portraitLg: { classes: "h-[264px] w-[220px] rounded-xl text-4xl", sizes: "240px" },
  portraitCard: {
    classes: "aspect-[5/6] w-[124px] rounded-xl text-4xl sm:w-[144px] lg:w-full",
    sizes: "(min-width: 1024px) 252px, 144px"
  }
};

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PersonAvatar({ name, image, priority = false, size = "md" }: PersonAvatarProps) {
  const avatar = avatarSizes[size];
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-line bg-paper font-semibold text-fudan ${avatar.classes}`}
    >
      {image ? (
        <SiteImage
          src={image}
          alt={`${name} profile photo`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          sizes={avatar.sizes}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
