const DHAKA = "Asia/Dhaka";

export function formatTaka(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD").format(amount)}`;
}

export function formatDhakaDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(new Date(value));
}

export function formatDhakaTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDhakaDateTime(value: string | Date) {
  return `${formatDhakaDate(value)}, ${formatDhakaTime(value)}`;
}

export function doctorName(name: string) {
  return /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`;
}
