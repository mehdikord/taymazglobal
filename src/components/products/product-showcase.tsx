import { Cog, Cpu, FlaskConical, Globe2, HardHat, Package, ShieldCheck, Shirt, Wheat, type LucideIcon, type LucideProps } from "lucide-react";
import { createElement } from "react";

const CATEGORY_ICON: Record<string, LucideIcon> = {
  chemicals: FlaskConical,
  construction: HardHat,
  electronics: Cpu,
  food: Wheat,
  machinery: Cog,
  textiles: Shirt,
};

export function CategoryIcon({ slug, ...props }: { slug: string } & LucideProps) {
  return createElement(CATEGORY_ICON[slug] ?? Package, props);
}

type ProductShowcaseProps = {
  title: string;
  categorySlug: string;
  categoryTitle?: string | null;
  specs: { label: string; value: string }[];
  verifiedLabel: string;
  worldwideLabel: string;
};

/** Illustrated stand-in for the product photo, used while a product has no media. */
export function ProductShowcase({ title, categorySlug, categoryTitle, specs, verifiedLabel, worldwideLabel }: ProductShowcaseProps) {
  const chips = specs.slice(0, 2);

  return (
    <div className="pd-showcase">
      <div aria-hidden="true" className="pd-showcase-grid" />
      <div aria-hidden="true" className="pd-showcase-aura" />

      <div className="pd-showcase-top">
        <span className="pd-showcase-pill">
          <ShieldCheck aria-hidden="true" className="size-3.5 text-emerald-300" />
          {verifiedLabel}
        </span>
        {categoryTitle && <span className="pd-showcase-pill pd-showcase-pill-muted">{categoryTitle}</span>}
      </div>

      <div className="pd-showcase-stage" aria-hidden="true">
        <span className="pd-orbit pd-orbit-outer"><i /></span>
        <span className="pd-orbit pd-orbit-inner"><i /></span>
        <span className="pd-showcase-core">
          <CategoryIcon slug={categorySlug} className="size-14 sm:size-16" strokeWidth={1.4} />
        </span>
        {chips.map((spec, index) => (
          <span key={spec.label} className={`pd-showcase-chip pd-showcase-chip-${index}`}>
            <small>{spec.label}</small>
            <strong>{spec.value}</strong>
          </span>
        ))}
      </div>

      <div className="pd-showcase-bottom">
        <p className="pd-showcase-title">{title}</p>
        <span className="pd-showcase-route" aria-hidden="true">
          <span />
        </span>
        <span className="pd-showcase-pill pd-showcase-pill-muted">
          <Globe2 aria-hidden="true" className="size-3.5" />
          {worldwideLabel}
        </span>
      </div>
    </div>
  );
}
