const topics = [
  {
    id: "prioritize",
    terms: [
      "优先",
      "逾期",
      "严重",
      "高危",
      "sla",
      "priority",
      "prioritize",
      "overdue",
      "critical",
      "severity",
    ],
  },
  {
    id: "coordinate",
    terms: [
      "修复",
      "整改",
      "窗口",
      "升级",
      "依赖",
      "repair",
      "remediat",
      "patch",
      "upgrade",
      "window",
    ],
  },
  {
    id: "verify",
    terms: [
      "验证",
      "闭环",
      "关闭",
      "回归",
      "复测",
      "verify",
      "close",
      "retest",
      "evidence",
    ],
  },
] as const;

export type KnowledgeTopic = (typeof topics)[number]["id"];

export function findKnowledgeTopics(question: string): KnowledgeTopic[] {
  const query = question.toLowerCase();
  return topics
    .map(({ id, terms }) => ({
      id,
      matches: terms.filter((term) => query.includes(term)).length,
    }))
    .filter(({ matches }) => matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .map(({ id }) => id);
}
