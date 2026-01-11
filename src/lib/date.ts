import { format } from "date-fns";

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatKoreanDate(iso: string): string {
  // iso: yyyy-MM-dd
  const [y, m, d] = iso.split("-").map((v) => Number(v));
  if (!y || !m || !d) return iso;
  return `${y}년 ${m}월 ${d}일`;
}

