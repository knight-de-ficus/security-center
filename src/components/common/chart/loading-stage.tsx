"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";

const ChartReadyContext = createContext<((id: string) => void) | null>(null);

export function useChartReady() {
  const report = useContext(ChartReadyContext);
  const id = useId();
  return useCallback(() => report?.(id), [report, id]);
}

export function ChartLoading({ finished = false }: { finished?: boolean }) {
  const t = useTranslations("template");
  return (
    <div
      className="sec-chart-stage-loader"
      data-finished={finished}
      role={finished ? undefined : "status"}
      aria-hidden={finished}
    >
      <span className="sec-chart-stage-spinner" aria-hidden="true" />
      {t("loading")}
    </div>
  );
}

interface ChartLoadingStageProps {
  chartCount: number;
  children: React.ReactNode;
}

export default function ChartLoadingStage({
  chartCount,
  children,
}: ChartLoadingStageProps) {
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const mountedCharts = useRef(new Set<string>());
  const busy = !ready;

  useEffect(() => {
    // Paint feedback before mounting a batch of charts.
    let mountFrame = 0;
    const feedbackFrame = requestAnimationFrame(() => {
      mountFrame = requestAnimationFrame(() => setStarted(true));
    });
    return () => {
      cancelAnimationFrame(feedbackFrame);
      cancelAnimationFrame(mountFrame);
    };
  }, []);

  useEffect(() => {
    if (!started || ready) return;
    // Leave each chart's own fallback available if its chunk stalls.
    const timeout = window.setTimeout(() => setReady(true), 5000);
    return () => window.clearTimeout(timeout);
  }, [started, ready]);

  const markChartReady = useCallback(
    (id: string) => {
      mountedCharts.current.add(id);
      if (mountedCharts.current.size === chartCount) setReady(true);
    },
    [chartCount],
  );

  return (
    <div className="sec-chart-stage">
      <ChartLoading finished={!busy} />
      <div
        className="sec-chart-stage-content"
        data-loading={busy}
        inert={busy}
        aria-busy={busy}
      >
        {started && (
          <ChartReadyContext value={markChartReady}>
            {children}
          </ChartReadyContext>
        )}
      </div>
    </div>
  );
}
