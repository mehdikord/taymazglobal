import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AboutGeography } from "@/components/about/about-geography";
import { AboutTeam } from "@/components/about/about-team";
import { AboutTimeline } from "@/components/about/about-timeline";
import { AboutValues } from "@/components/about/about-values";
import { CtaSection } from "@/components/home/cta-section";
import { PageHero } from "@/components/shared/page-hero";
import { ABOUT_TIMELINE } from "@/data/home";
import type { AppLocale } from "@/i18n/routing";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import { getOffices } from "@/lib/repositories/offices";
import { getPageContent } from "@/lib/repositories/pages";
import { getTeamMembers } from "@/lib/repositories/team";

type AboutPageProps = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  const translations = await getTranslations({ locale, namespace: "About" });
  return { title: translations("metaTitle"), description: translations("metaDescription") };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const about = await getTranslations({ locale, namespace: "About" });
  const home = await getTranslations({ locale, namespace: "Home" });
  const [offices, members, storyContent] = await Promise.all([
    getOffices(),
    getTeamMembers(),
    getPageContent("about", locale),
  ]);

  const milestones = [
    ...ABOUT_TIMELINE.map((item) => ({
      year: item.year,
      title: getLocalizedText(item.title, locale),
      description: getLocalizedText(item.description, locale),
    })),
    { year: about("timelineNow"), title: about("timelineNowTitle"), description: about("timelineNowDescription"), current: true },
  ];

  return (
    <>
      <PageHero
        eyebrow={about("eyebrow")}
        title={about("title")}
        description={about("description")}
        breadcrumbs={[{ href: "/", label: about("breadcrumbHome") }]}
        breadcrumbLabel={about("breadcrumbLabel")}
      />

      {storyContent ? (
        <section
          aria-label={about("storyTitle")}
          className="relative overflow-hidden bg-white py-20 sm:py-28"
        >
          <div className="container-shell">
            <article
              className="page-content"
              dangerouslySetInnerHTML={{ __html: storyContent }}
            />
          </div>
        </section>
      ) : null}

      <AboutTeam locale={locale} members={members} />

      <AboutValues locale={locale} />

      <AboutTimeline
        locale={locale}
        eyebrow={about("timelineEyebrow")}
        title={about("timelineTitle")}
        description={about("timelineDescription")}
        milestones={milestones}
      />

      <AboutGeography locale={locale} offices={offices} />

      <CtaSection
        title={home("cta.title")}
        description={home("cta.description")}
        primaryLabel={home("cta.primary")}
        secondaryLabel={home("cta.secondary")}
      />
    </>
  );
}
