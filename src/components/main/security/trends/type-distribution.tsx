"use client";

import { useFormatter, useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import { findingTypeCounts } from "./dashboard-data";

export default function TypeDistribution() {
  const t = useTranslations("security");
  const format = useFormatter();
  const max = findingTypeCounts[0]?.total ?? 1;

  return (
    <ComponentCard title={t("demo.classTypes")} columns={8} variant="security">
      <ul className="sec-type-distribution">
        {findingTypeCounts.map(({ type, role, total }) => (
          <li key={type}>
            <span>{t(`findings.${type}`)}</span>
            <span className="sec-bar-track" aria-hidden="true">
              <span
                className="sec-bar-fill"
                style={{
                  inlineSize: `${(total / max) * 100}%`,
                  backgroundColor: `var(--color-sec-${role})`,
                }}
              />
            </span>
            <strong className="sec-tabular">{format.number(total)}</strong>
          </li>
        ))}
      </ul>
    </ComponentCard>
  );
}
