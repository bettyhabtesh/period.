// Simplified Ethiopian calendar conversion
// Ethiopian calendar is ~7-8 years behind Gregorian
// 13 months: 12 of 30 days + Pagume (5-6 days)

export function gregorianToEthiopian(date: Date): { year: number; month: number; day: number } {
  const gc = date;
  const gYear = gc.getFullYear();
  const gMonth = gc.getMonth() + 1;
  const gDay = gc.getDate();

  let etYear = gYear - 8;
  let etMonth = gMonth - 4;
  let etDay = gDay + 6;

  if (etDay > 30) {
    etDay -= 30;
    etMonth += 1;
  }
  if (etMonth > 13) {
    etMonth -= 13;
    etYear += 1;
  }
  if (etMonth <= 0) {
    etMonth += 13;
    etYear -= 1;
  }

  return { year: etYear, month: etMonth, day: etDay };
}

export const ETH_MONTH_NAMES = [
  'መስከረም', 'ጥቅምት', 'ህዳር', 'ታህሳስ', 'ጥር', 'የካቲት',
  'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ',
];

export function formatEthiopianDate(date: Date): string {
  const { year, month, day } = gregorianToEthiopian(date);
  const monthName = ETH_MONTH_NAMES[month - 1] ?? 'ጥር';
  return `${monthName} ${day}, ${year} E.C`;
}

export function formatEthiopianShort(date: Date): string {
  const { year, month, day } = gregorianToEthiopian(date);
  const monthName = ETH_MONTH_NAMES[month - 1] ?? 'ጥር';
  return `${monthName} ${day}`;
}

export function getEthiopianMonthName(date: Date): string {
  const { month } = gregorianToEthiopian(date);
  return ETH_MONTH_NAMES[month - 1] ?? 'ጥር';
}

export function getEthiopianYear(date: Date): number {
  return gregorianToEthiopian(date).year;
}
