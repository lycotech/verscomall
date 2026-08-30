const NAIRA_FORMATTER = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 2,
});

/** Format an integer kobo amount as a Naira display string, e.g. 150000 -> "₦1,500.00". */
export function formatKobo(kobo: number): string {
  return NAIRA_FORMATTER.format(kobo / 100);
}

export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

export function koboToNaira(kobo: number): number {
  return kobo / 100;
}
