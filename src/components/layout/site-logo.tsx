import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type SiteLogoVariant = "header" | "footer";

const LOGO_SOURCES: Record<SiteLogoVariant, { src: string; width: number; height: number; className: string }> = {
  header: { src: "/images/logo-header.png", width: 957, height: 372, className: "h-10 sm:h-11" },
  footer: { src: "/images/logo.png", width: 1184, height: 1194, className: "h-14 sm:h-16" },
};

export function SiteLogo({ className, variant = "header" }: { className?: string; variant?: SiteLogoVariant }) {
  const common = useTranslations("Common");
  const logo = LOGO_SOURCES[variant];

  return (
    <Link
      href="/"
      className={cn("group inline-flex min-h-11 items-center rounded-xl focus-visible:outline-3 focus-visible:outline-brand-red", className)}
      aria-label={common("brandName")}
    >
      <Image
        src={logo.src}
        alt={common("brandName")}
        width={logo.width}
        height={logo.height}
        className={cn("w-auto object-contain", logo.className)}
        loading={variant === "header" ? "eager" : "lazy"}
        preload={variant === "header"}
      />
    </Link>
  );
}
