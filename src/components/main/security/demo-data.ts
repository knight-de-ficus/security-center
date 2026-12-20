import { initialVulnerabilities, snapshotDate } from "./data";
import type { Vulnerability } from "./types";

export const departments = [
  "servers",
  "network",
  "product",
  "platformOps",
  "dataOps",
  "identity",
  "securityOps",
  "cloud",
  "workplace",
  "quality",
] as const;
export const tasks = [
  "exercise",
  "weeklyScan",
  "releaseReview",
  "cloudReview",
] as const;

export const demoFindings: Vulnerability[] = initialVulnerabilities.map(
  (item, index) => {
    const host = index % 18;
    const rotation = Math.floor(index / 18);
    return {
      ...item,
      title: index === 3 || index === 7 ? "remoteExecution" : item.title,
      status:
        rotation === 2
          ? "closed"
          : rotation === 0 && item.status === "closed"
            ? "inProgress"
            : item.status,
      riskSource: tasks[(host + rotation) % tasks.length],
      handler: ["Mei Lin", "Jordan Lee", "Sam Zhao"][host % 3],
      cve: index % 3 === 0 ? `CVE-2026-${900000 + host}` : "",
      riskContact: ["Rachel Wu", "Noah Chen", "Taylor Kim"][host % 3],
      ip: `192.0.2.${10 + host}`,
      team: departments[host % departments.length],
      task: tasks[(host + Math.floor(index / 18)) % tasks.length],
      created:
        index < 10 && item.due >= "2026-11-19" ? "2026-11-19" : item.created,
    };
  },
);

export const previousFindings = demoFindings
  .filter((item) => item.created <= "2026-11-15")
  .map((item, index): Vulnerability =>
    item.status === "closed" && index % 2 === 0
      ? { ...item, status: "inProgress" }
      : item,
  );

export function isUnclosed(item: Vulnerability) {
  return item.status !== "closed";
}

export function isHighRisk(item: Vulnerability) {
  return item.severity === "high" || item.severity === "critical";
}

export function needsAttention(item: Vulnerability) {
  const days = (Date.parse(item.due) - Date.parse(snapshotDate)) / 86400000;
  return isUnclosed(item) && days <= 7;
}
