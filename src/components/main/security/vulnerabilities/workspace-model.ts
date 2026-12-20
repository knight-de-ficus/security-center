import { typeRoles } from "../chart-roles";
import { severities, statuses } from "../data";
import { isHighRisk, isUnclosed, needsAttention } from "../demo-data";
import type { Vulnerability } from "../types";

export const views = [
  "findings",
  "ip",
  "owner",
  "team",
  "task",
  "asset",
  "title",
  "cve",
] as const;
export type FindingView = (typeof views)[number];
export type GroupView = Exclude<FindingView, "findings">;
export type Translate = { (key: string): string; has(key: string): boolean };
export const typeIds = Object.keys(typeRoles);

export const emptyFilters = {
  search: "",
  scope: "all",
  severity: "all",
  owner: "all",
  team: "all",
  status: "all",
  title: "all",
  handler: "all",
  ip: "all",
  asset: "all",
  cve: "all",
  task: "all",
  sort: "severity",
};
export type FindingFilters = typeof emptyFilters;
export const scopes = ["all", "unclosed", "attention"] as const;
export const dayMs = 86400000;

export function typeName(id: string, t: Translate) {
  return id && t.has(`findings.${id}`)
    ? t(`findings.${id}`)
    : id || t("register.unassigned");
}

export function findingName(item: Vulnerability, t: Translate) {
  return item.name || typeName(item.title, t);
}

export function teamName(id: string, t: Translate) {
  if (t.has(`demo.departments.${id}`)) return t(`demo.departments.${id}`);
  return t.has(`teams.${id}`) ? t(`teams.${id}`) : id;
}

export function taskName(id: string, t: Translate) {
  return t.has(`demo.tasks.${id}`) ? t(`demo.tasks.${id}`) : id;
}

export function taskIds(item: Vulnerability) {
  return [
    ...new Set(
      [item.task, ...(item.linkedTasks ?? [])].filter(
        (task): task is string => !!task,
      ),
    ),
  ];
}

export function groupIds(item: Vulnerability, view: GroupView): string[] {
  if (view === "task") {
    const linked = taskIds(item);
    return linked.length ? linked : [""];
  }
  return [item[view] || ""];
}

export function groupName(view: GroupView, id: string, t: Translate) {
  if (!id) return t("register.unassigned");
  if (view === "team") return teamName(id, t);
  if (view === "task") return taskName(id, t);
  if (view === "title") return typeName(id, t);
  return id;
}

export function groupFilters(
  view: GroupView,
  id: string,
): Partial<FindingFilters> {
  switch (view) {
    case "ip":
      return { ip: id };
    case "owner":
      return { owner: id };
    case "team":
      return { team: id };
    case "task":
      return { task: id };
    case "asset":
      return { asset: id };
    case "title":
      return { title: id };
    case "cve":
      return { cve: id };
  }
}

export function filterFindings(
  items: Vulnerability[],
  filter: FindingFilters,
  t: Translate,
) {
  const query = filter.search.trim().toLowerCase();
  const matchesTask = (item: Vulnerability) =>
    filter.task === "all" ||
    (filter.task === ""
      ? taskIds(item).length === 0
      : taskIds(item).includes(filter.task));
  return items
    .filter(
      (item) =>
        (filter.scope === "all" ||
          (filter.scope === "unclosed"
            ? isUnclosed(item)
            : needsAttention(item))) &&
        (filter.severity === "all" ||
          (filter.severity === "highRisk"
            ? isHighRisk(item)
            : item.severity === filter.severity)) &&
        (filter.status === "all" || item.status === filter.status) &&
        (filter.owner === "all" || item.owner === filter.owner) &&
        (filter.team === "all" || item.team === filter.team) &&
        (filter.title === "all" || item.title === filter.title) &&
        (filter.handler === "all" || (item.handler ?? "") === filter.handler) &&
        (filter.ip === "all" || item.ip === filter.ip) &&
        (filter.asset === "all" || item.asset === filter.asset) &&
        (filter.cve === "all" || (item.cve ?? "") === filter.cve) &&
        matchesTask(item) &&
        (!query ||
          [
            item.id,
            item.cve,
            item.ip,
            item.asset,
            item.owner,
            item.handler,
            item.riskSource,
            item.riskContact,
            findingName(item, t),
            typeName(item.title, t),
            teamName(item.team, t),
            ...taskIds(item).map((task) => taskName(task, t)),
          ].some((value) => value?.toLowerCase().includes(query))),
    )
    .sort((a, b) =>
      filter.sort === "due"
        ? a.due.localeCompare(b.due)
        : filter.sort === "newest"
          ? b.created.localeCompare(a.created)
          : severities.indexOf(a.severity) - severities.indexOf(b.severity) ||
            a.due.localeCompare(b.due),
    );
}

export function initialFilters(
  severity?: string,
  state?: string,
  type?: string,
): FindingFilters {
  return {
    ...emptyFilters,
    title: type && typeIds.includes(type) ? type : "all",
    severity:
      severity === "highRisk" || severities.some((key) => key === severity)
        ? severity!
        : "all",
    scope: scopes.some((key) => key === state) ? state! : "all",
    status: statuses.some((key) => key === state) ? state! : "all",
  };
}

export function nextFindingId(items: Vulnerability[]) {
  const max = items.reduce((highest, item) => {
    const match = /^VUL-(\d+)$/.exec(item.id);
    const value = match ? Number(match[1]) : 0;
    return Number.isSafeInteger(value) && value < Number.MAX_SAFE_INTEGER
      ? Math.max(highest, value)
      : highest;
  }, 2048);
  return `VUL-${max + 1}`;
}

export function updateFinding(
  item: Vulnerability,
  next: Vulnerability,
): Vulnerability {
  return item.status === next.status
    ? next
    : {
        ...next,
        followUps: [
          ...(item.followUps ?? []),
          { from: item.status, to: next.status, at: new Date().toISOString() },
        ],
      };
}
