export const chartRoles = {
  discovered: "data-discovered",
  remediated: "data-remediated",
  backlog: "data-backlog",
  closed: "data-closed",
  net: "data-net",
  duration: "data-duration",
  total: "data-total",
  open: "data-workflow-open",
  inProgress: "data-workflow-progress",
} as const;

// Category color indicates the typical impact illustrated by this data set.
export const typeRoles: Readonly<Record<string, string>> = {
  remoteExecution: "critical",
  sqlInjection: "data-type-injection",
  accessControl: "medium",
  exposedConfig: "data-type-config",
  outdatedLibrary: "data-type-dependency",
  weakPassword: "data-type-credential",
  missingHeaders: "low",
  fileUpload: "high",
  sensitiveData: "data-type-disclosure",
};
