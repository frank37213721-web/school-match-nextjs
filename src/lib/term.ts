/**
 * 學校目前要填寫／媒合的學期（以台灣時間判斷）。
 * 6–11 月：當年的第一學期；12 月到隔年 5 月：該學年度的第二學期。
 */
export function getApplicationTerm(now: Date = new Date()) {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
  })
    .format(now)
    .split("-")
    .map(Number);

  return {
    academicYear: String(year - (month >= 6 ? 1911 : 1912)),
    semester: month >= 6 && month <= 11 ? ("第一學期" as const) : ("第二學期" as const),
  };
}
