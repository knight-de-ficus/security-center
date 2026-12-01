"use client";
import type { CSSProperties } from "react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import AsyncState from "./async-state";
export interface HeatmapRow {
  id: string;
  label: string;
  values: (number | null)[];
}
export interface ActivityHeatmapProps {
  rows: HeatmapRow[];
  categories: string[];
  unit?: string;
  groups?: string[];
  legend?: { less: string; more: string; description?: string };
  thresholds?: readonly number[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}
export default function ActivityHeatmap({
  rows,
  categories,
  unit = "",
  groups = [],
  legend,
  thresholds = [1, 2, 3, 4, 5],
  loading,
  error,
  onRetry,
}: ActivityHeatmapProps) {
  const style = {
    "--heatmap-columns": Math.max(1, categories.length),
    "--heatmap-groups": Math.max(1, groups.length),
  } as CSSProperties;
  return (
    <AsyncState
      loading={loading}
      error={error}
      onRetry={onRetry}
      empty={!rows.length || !categories.length}
    >
      <div className="em-heatmap" style={style}>
        <div className="sec-heatmap-scroll">
          {groups.length > 0 && (
            <div className="sec-heatmap-labels">
              <span />
              {groups.map((label, i) => (
                <span key={i}>{label}</span>
              ))}
            </div>
          )}
          {rows.map((row) => (
            <div className="sec-heatmap-row" key={row.id}>
              <span>{row.label}</span>
              <div>
                {categories.map((category, i) => {
                  const value = row.values[i];
                  const level =
                    typeof value === "number" && Number.isFinite(value)
                      ? Math.min(
                          5,
                          thresholds.filter((threshold) => value >= threshold)
                            .length,
                        )
                      : 0;
                  const missing =
                    typeof value !== "number" || !Number.isFinite(value);
                  const label = `${row.label} · ${category} · ${missing ? "—" : value}${missing ? "" : ` ${unit}`}`;
                  return (
                    <Tooltip key={i}>
                      <TooltipTrigger
                        className={`sec-heatmap-cell heat-${level}`}
                        aria-label={label}
                        data-missing={missing || undefined}
                      />
                      <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {legend && (
          <div className="sec-heatmap-key">
            <span>{legend.less}</span>
            {[0, ...thresholds.slice(0, 5)].map((value, i) => (
              <span key={i} className="sec-heatmap-key-item">
                <i className={`heat-${i}`} aria-hidden="true" />
                <span>{value}</span>
              </span>
            ))}
            <span>{legend.more}</span>
            {legend.description && <p>{legend.description}</p>}
          </div>
        )}
      </div>
    </AsyncState>
  );
}
