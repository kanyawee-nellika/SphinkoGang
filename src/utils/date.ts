export function formatDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

// Checks that a YYYY-MM-DD string is a real date (e.g. rejects 2026-02-31)
export function isValidDateString(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// Age from a YYYY-MM-DD birthday, e.g. "2 y 3 m"
export function getAgeText(birthDate: string) {
  const [year, month, day] = birthDate.split("-").map(Number);
  const birth = new Date(year, month - 1, day);
  const now = new Date();

  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());

  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 0) return "";

  return `${Math.floor(months / 12)} y ${months % 12} m`;
}
