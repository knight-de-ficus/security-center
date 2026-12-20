export type Severity = "critical" | "high" | "medium" | "low";
export type VulnerabilityStatus = "open" | "inProgress" | "resolved" | "closed";
export interface Vulnerability {
  id: string;
  title: string;
  name?: string;
  severity: Severity;
  status: VulnerabilityStatus;
  asset: string;
  ip: string;
  team: string;
  owner: string;
  score: number;
  created: string;
  due: string;
  notes: string;
  task?: string;
  linkedTasks?: string[];
  reporter?: string;
  riskSource?: string;
  handler?: string;
  cve?: string;
  riskContact?: string;
  description?: string;
  attachments?: File[];
  followUps?: FindingFollowUp[];
}

export type FindingFollowUp =
  | { from: VulnerabilityStatus; to: VulnerabilityStatus; at: string }
  | { text: string; at: string };
