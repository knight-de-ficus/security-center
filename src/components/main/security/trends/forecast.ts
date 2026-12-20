import { newFindings, remediated, trendDays } from "../data";

const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export function projectFlows(initialBacklog: number) {
  const typicalArrivals = mean(newFindings.slice(-14));
  const recentCapacity = mean(remediated.slice(-14));
  const throughputPerFinding =
    recentCapacity / Math.max(initialBacklog, recentCapacity);
  const lastDate = Date.parse(trendDays.at(-1)!);
  let backlog = initialBacklog;
  return Array.from({ length: 7 }, (_, index) => {
    const weekdayArrivals = mean([
      newFindings.at(index - 7)!,
      newFindings.at(index - 14)!,
    ]);
    const arrivals = Math.round((weekdayArrivals + typicalArrivals) / 2);
    const available = backlog + arrivals;
    const repairs = Math.min(
      available,
      Math.round(Math.min(recentCapacity, available * throughputPerFinding)),
    );
    backlog = available - repairs;
    return {
      date: new Date(lastDate + (index + 1) * 86400000)
        .toISOString()
        .slice(0, 10),
      arrivals,
      repairs,
      backlog,
    };
  });
}
