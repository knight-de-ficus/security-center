"use client";
import { useState, useSyncExternalStore } from "react";
import ChartLoadingStage from "@/components/common/chart/loading-stage";
import PageHeader from "../shared/page-header";
import PeriodControl from "../shared/period-control";
import { demoFindings } from "../demo-data";
import HomeMetrics from "./home-metrics";
import RiskAnalysis from "./risk-analysis";
import DepartmentComparison from "./department-comparison";
import Attention from "./attention";

// At shorter heights the plots keep their readable minimum and the page scrolls.
function getExtraChartHeight() {
  if (window.innerWidth < 1024) return 0;
  return Math.min(260, Math.max(0, Math.floor((window.innerHeight - 922) / 2)));
}

function subscribeToResize(onResize: () => void) {
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

export default function SecurityOverview() {
  const [days, setDays] = useState(30);
  const extraHeight = useSyncExternalStore(
    subscribeToResize,
    getExtraChartHeight,
    () => 0,
  );
  return (
    <>
      <PageHeader
        page="overview"
        action={<PeriodControl days={days} onChange={setDays} />}
      />
      <ChartLoadingStage chartCount={2}>
        <div className="sec-demo-stack sec-demo-home">
          <HomeMetrics />
          <RiskAnalysis
            days={days}
            items={demoFindings}
            split
            height={165 + extraHeight}
          />
          <DepartmentComparison height={213 + extraHeight} />
          <Attention />
        </div>
      </ChartLoadingStage>
    </>
  );
}
