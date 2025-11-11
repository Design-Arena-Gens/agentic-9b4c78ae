const compactNumber = new Intl.NumberFormat("en", {
  notation: "compact",
});

export function formatCompactNumber(value: number): string {
  return compactNumber.format(value);
}

export function formatLocaleNumber(value: number): string {
  return new Intl.NumberFormat("en").format(value);
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
