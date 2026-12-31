const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60 * 1000;

function getNepalStartOfDay(input) {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const parsed = new Date(`${input.trim()}T00:00:00+05:45`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const dateObj = input ? new Date(input) : new Date();
  if (Number.isNaN(dateObj.getTime())) {
    return null;
  }
  const nepal = new Date(dateObj.getTime() + NEPAL_OFFSET_MS);
  const year = nepal.getUTCFullYear();
  const month = String(nepal.getUTCMonth() + 1).padStart(2, "0");
  const day = String(nepal.getUTCDate()).padStart(2, "0");
  return new Date(`${year}-${month}-${day}T00:00:00+05:45`);
}

function getNepalMaxBookingDate(months = 2) {
  const today = getNepalStartOfDay();
  const nepal = new Date(today.getTime() + NEPAL_OFFSET_MS);
  const year = nepal.getUTCFullYear();
  const month = nepal.getUTCMonth();
  const day = nepal.getUTCDate();
  const target = new Date(Date.UTC(year, month + months, 1));
  const maxDayInTarget = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, maxDayInTarget);
  const ty = target.getUTCFullYear();
  const tm = String(target.getUTCMonth() + 1).padStart(2, "0");
  const td = String(clampedDay).padStart(2, "0");
  return new Date(`${ty}-${tm}-${td}T00:00:00+05:45`);
}

module.exports = {
  getNepalStartOfDay,
  getNepalMaxBookingDate,
};
