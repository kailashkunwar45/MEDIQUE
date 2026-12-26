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

module.exports = {
  getNepalStartOfDay,
};
