import type { CourseInfo } from "@/app/api/checkout/text";

export type PriceProps = { prices: Record<string, CourseInfo> };

export interface CourseData {
  course: string;
  duration: string;
  price?: string;
  priceKey?: string;
  students?: number;
  fiveLessons?: string;
  tenLessons?: string;
}

export function priceRows(rows: CourseData[], prices: PriceProps["prices"], language: string) {
  const tr = language === "tr";
  const format = new Intl.NumberFormat(tr ? "tr-TR" : "en-US", { maximumFractionDigits: 2 });
  function amount(key: string, divisor = 1) {
    const item = prices[key];
    if (!Number.isFinite(item?.amount) || !item?.currency) return "";
    const code = item.currency.toUpperCase();
    return `${format.format(item.amount / divisor)} ${tr && code === "TRY" ? "TL" : code}`;
  }

  return rows.map(row => {
    if (row.priceKey) {
      const value = amount(row.priceKey);
      return { ...row, price: value ? value + (tr ? " (toplam)" : "") : "—" };
    }
    if (row.students && row.fiveLessons && row.tenLessons) {
      const five = amount(row.fiveLessons, 5 * row.students);
      const ten = amount(row.tenLessons, 10 * row.students);
      const value = five && ten && five !== ten
        ? `5 ders: ${five} / 10 ders: ${ten}`
        : five || ten;
      return { ...row, price: value ? value + " (kişi başı)" : "—" };
    }
    return row;
  });
}
