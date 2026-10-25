import { ArrowLeft, ArrowRight, Crown, FileCheck2, Settings2, TrendingUp, Truck, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { formatNumber } from "@/components/about/about-format";
import { LinkedinIcon } from "@/components/icons/linkedin-icon";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import type { TeamDepartment, TeamMember } from "@/types";

const DEPARTMENT_ICON: Record<TeamDepartment, LucideIcon> = {
  leadership: Crown,
  operations: Settings2,
  customs: FileCheck2,
  sales: TrendingUp,
  logistics: Truck,
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("‌")
    .toUpperCase();
}

type AboutTeamProps = { locale: AppLocale; members: TeamMember[] };

export async function AboutTeam({ locale, members }: AboutTeamProps) {
  if (members.length === 0) return null;

  const t = await getTranslations({ locale, namespace: "About" });
  const team = await getTranslations({ locale, namespace: "Team" });
  const departments = new Set(members.map((member) => member.department)).size;
  const Arrow = locale === "fa" ? ArrowLeft : ArrowRight;

  return (
    <section className="about-team relative isolate overflow-hidden py-16 text-white sm:py-20">
      <div aria-hidden="true" className="about-team-grid absolute inset-0 -z-10" />
      <div aria-hidden="true" className="about-team-aura about-team-aura-one -z-10" />

      <div className="container-shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="about-eyebrow about-eyebrow-dark">
              <span aria-hidden="true" className="about-eyebrow-dot" />
              {t("teamEyebrow")}
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("teamTitle")}</h2>
            <p className="mt-3 text-base leading-8 text-white/65">{t("teamDescription")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
            <p className="whitespace-nowrap text-white/60">
              <strong className="text-lg font-extrabold text-white">{formatNumber(members.length, locale)}</strong> {t("teamMembers")}
              <span aria-hidden="true" className="mx-2.5 text-white/25">|</span>
              <strong className="text-lg font-extrabold text-white">{formatNumber(departments, locale)}</strong> {t("teamDepartments")}
            </p>
            <Link href="/team" className="about-team-link group focus-ring">
              {t("teamViewAll")}
              <Arrow aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => {
            const name = getLocalizedText(member.name, locale);
            const Icon = DEPARTMENT_ICON[member.department];
            return (
              <li key={member.id} className="about-member group" data-department={member.department}>
                <span className="about-member-avatar">
                  {member.imageUrl ? (
                    <Image src={member.imageUrl} alt={name} fill sizes="136px" className="object-cover" />
                  ) : (
                    <span aria-hidden="true">{getInitials(name)}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-extrabold">{name}</span>
                  <span className="mt-1 block truncate text-sm text-white/65">{getLocalizedText(member.role, locale)}</span>
                  <span className="about-member-department mt-3">
                    <Icon aria-hidden="true" className="size-3.5" />
                    {team(`departments.${member.department}`)}
                  </span>
                </span>
                {member.linkedIn && (
                  <a href={member.linkedIn} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn — ${name}`} className="about-member-social focus-ring">
                    <LinkedinIcon className="size-3.5" />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
