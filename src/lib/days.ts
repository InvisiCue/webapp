/** The last n UTC days, oldest first, each with its value from a "YYYY-MM-DD" map. */
export function lastDays(n: number, values: Record<string, number>, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (n - 1 - i)));
    return {
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      value: Number(values[d.toISOString().slice(0, 10)] ?? 0),
    };
  });
}

export function duration(seconds: number) {
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
