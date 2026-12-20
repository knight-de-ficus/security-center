import { z } from "zod";

const date = z.iso.date();
const ip = z.union([z.literal(""), z.ipv4(), z.ipv6()]);
const smallText = z.string().trim().max(120);

export const recordFields = z
  .object({
    name: smallText.min(1),
    title: smallText.min(1),
    severity: z.enum(["critical", "high", "medium", "low"]),
    status: z.enum(["open", "inProgress", "resolved", "closed"]),
    ip,
    asset: smallText,
    owner: smallText,
    team: smallText,
    handler: smallText,
    riskSource: smallText,
    riskContact: smallText,
    task: smallText,
    cve: z
      .string()
      .trim()
      .regex(/^(?:CVE-\d{4}-\d{4,})?$/i),
    score: z.number().min(0).max(10),
    created: date,
    due: date,
    notes: z.string().max(2000),
    description: z.string().max(20000),
  })
  .refine((item) => item.due >= item.created, { path: ["due"] });

export type EditableFinding = z.infer<typeof recordFields>;
