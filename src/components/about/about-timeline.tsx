"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, type CSSProperties } from "react";

import { formatNumber } from "@/components/about/about-format";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export type AboutMilestone = { year: string; title: string; description: string; current?: boolean };

type AboutTimelineProps = {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  description: string;
  milestones: AboutMilestone[];
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function AboutTimeline({ locale, eyebrow, title, description, milestones }: AboutTimelineProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const reduce = useReducedMotion() ?? false;
  const show = inView || reduce;

  return (
    <section ref={ref} className="about-timeline relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="container-shell relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="about-eyebrow">
            <span aria-hidden="true" className="about-eyebrow-dot" />
            {eyebrow}
          </p>
          <h2 className="mt-5 text-balance text-4xl font-extrabold tracking-tight text-brand-navy sm:text-5xl">{title}</h2>
          <p className="mt-4 text-base leading-8 text-muted sm:text-lg">{description}</p>
        </div>

        <div className="about-timeline-list relative mt-16" style={{ "--about-steps": milestones.length } as CSSProperties} data-show={show || undefined}>
          <span aria-hidden="true" className="about-timeline-rail">
            <span className="about-timeline-rail-fill" />
          </span>
          <ol className="about-timeline-steps">
            {milestones.map((milestone, index) => {
              const year = /^\d+$/.test(milestone.year) ? formatNumber(Number(milestone.year), locale) : milestone.year;
              return (
                <motion.li
                  key={`${milestone.year}-${index}`}
                  className={cn("about-milestone", milestone.current && "about-milestone-current")}
                  initial={false}
                  animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.25 + index * 0.25, ease: EASE }}
                >
                  <span aria-hidden="true" className="about-milestone-node">
                    <span />
                  </span>
                  <div className="about-milestone-card">
                    <p aria-hidden="true" className="about-milestone-year">{year}</p>
                    <p className="about-milestone-label">{year}</p>
                    <h3 className="mt-2 text-xl font-extrabold text-brand-navy">{milestone.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted">{milestone.description}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
