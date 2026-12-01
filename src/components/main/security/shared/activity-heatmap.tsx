"use client";
import { useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import ActivityHeatmap from "@/components/common/activity-heatmap";
import { heatmap, trendDays } from "../data";
export default function SecurityActivityHeatmap() {
  const t = useTranslations("security");
  return (
    <ComponentCard
      columns={12}
      variant="security"
      title={t("activityHeatmap")}
      action={
        <span className="sec-period-caption">
          {t("metaRange", { start: trendDays[2], end: trendDays.at(-1) ?? "" })}
        </span>
      }
    >
      <ActivityHeatmap
        rows={heatmap.map((row) => ({
          id: row.team,
          label: t(`teams.${row.team}`),
          values: row.values,
        }))}
        categories={trendDays.slice(2)}
        unit={t("units.findings")}
        groups={[1, 2, 3, 4].map((week) => t("weekNumber", { week }))}
        legend={{
          less: t("less"),
          more: t("more"),
          description: t("heatmapDataset"),
        }}
      />
    </ComponentCard>
  );
}
