// task_management_frontend/src/utils/dateFormatter.ts

/**
 * Returns ordinal suffix for a day number (e.g. 1st, 2nd, 3rd, 4th, 11th, 21st, etc.)
 */
export function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

/**
 * Formats a single date into an ordinal string: e.g. "11th Sep 2026"
 */
export function formatOrdinalDate(date: Date | string | number): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return String(date || "");
  const day = d.getDate();
  const suffix = getOrdinalSuffix(day);
  const month = d.toLocaleDateString("en-US", { month: "short" });
  const year = d.getFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

/**
 * Formats a start and end date into a clean human-readable ordinal range:
 * e.g.
 * - Same month: "11th Sep to 18th Sep 2026"
 * - Different months: "28th Aug to 5th Sep 2026"
 * - Different years: "28th Dec 2025 to 5th Jan 2026"
 * - Single date: "11th Sep 2026"
 */
export function formatFriendlyDateRange(
  startDate?: Date | string | number | null,
  endDate?: Date | string | number | null
): string {
  if (!startDate && !endDate) return "";
  if (startDate && !endDate) return formatOrdinalDate(startDate);
  if (!startDate && endDate) return formatOrdinalDate(endDate);

  const start = new Date(startDate!);
  const end = new Date(endDate!);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return [startDate, endDate].filter(Boolean).join(" - ");
  }

  const startDay = start.getDate();
  const startSuffix = getOrdinalSuffix(startDay);
  const endDay = end.getDate();
  const endSuffix = getOrdinalSuffix(endDay);

  const startMonth = start.toLocaleDateString("en-US", { month: "short" });
  const endMonth = end.toLocaleDateString("en-US", { month: "short" });

  const startYear = start.getFullYear();
  const endYear = end.getFullYear();

  if (startYear === endYear) {
    if (startMonth === endMonth) {
      if (startDay === endDay) {
        return `${startDay}${startSuffix} ${startMonth} ${startYear}`;
      }
      return `${startDay}${startSuffix} Sep to ${endDay}${endSuffix} ${startMonth} ${startYear}`.replace(
        "Sep to",
        `${startMonth} to`
      );
    }
    return `${startDay}${startSuffix} ${startMonth} to ${endDay}${endSuffix} ${endMonth} ${startYear}`;
  }

  return `${startDay}${startSuffix} ${startMonth} ${startYear} to ${endDay}${endSuffix} ${endMonth} ${endYear}`;
}
