import { ClipboardList } from "lucide-react";

import { formatIndex } from "@/components/about/about-format";
import { getLocalizedText } from "@/lib/i18n/get-localized-text";
import type { AppLocale } from "@/i18n/routing";
import type { ProductSpec } from "@/types";

type ProductSpecsProps = {
  specs: ProductSpec[];
  locale: AppLocale;
  title: string;
  emptyLabel?: string;
};

export function ProductSpecs({ specs, locale, title, emptyLabel }: ProductSpecsProps) {
  if (specs.length === 0 && !emptyLabel) return null;

  return (
    <div className="pd-specs">
      <div className="pd-specs-head">
        <span className="grid size-9 place-items-center rounded-xl bg-brand-navy text-white">
          <ClipboardList aria-hidden="true" className="size-4" />
        </span>
        <h3 className="text-base font-extrabold text-brand-navy">{title}</h3>
        {specs.length > 0 && <span className="ms-auto rounded-full bg-brand-navy-soft px-2.5 py-0.5 text-xs font-extrabold text-brand-navy">{specs.length}</span>}
      </div>
      {specs.length === 0 ? (
        <p className="px-6 py-6 text-sm leading-7 text-muted">{emptyLabel}</p>
      ) : (
        <dl>
          {specs.map((spec, index) => (
            <div key={getLocalizedText(spec.label, locale)} className="pd-spec-row">
              <dt>
                <span className="pd-spec-index">{formatIndex(index + 1, locale)}</span>
                {getLocalizedText(spec.label, locale)}
              </dt>
              <span aria-hidden="true" className="pd-spec-leader" />
              <dd>{getLocalizedText(spec.value, locale)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
