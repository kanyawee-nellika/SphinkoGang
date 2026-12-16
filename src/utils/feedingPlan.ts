export type FeedingDayType = "WET_DAY" | "DRY_ONLY_DAY";

export type FeedingDayInfo = {
  date: string;
  weekNo: number;
  dayType: FeedingDayType;
  weekday: number;
  weekParity: "ODD" | "EVEN";
};

export function getFeedingDayInfo(selectedDate: Date | string, planStartDate: string): FeedingDayInfo {
  // Convert selectedDate to Date
  let date: Date;

  console.log("DEBUG feedingPlan call:", selectedDate, selectedDate instanceof Date, selectedDate?.constructor?.name);

  if (selectedDate instanceof Date) {
    date = selectedDate;
  } else if (typeof selectedDate === "string") {
    const [year, month, day] = selectedDate.split("-").map(Number);
    date = new Date(year, month - 1, day);
  } else {
    throw new Error(`Invalid selectedDate type: ${typeof selectedDate}`);
  }

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid selected date.");
  }

  // Convert dates to calendar-day numbers
  const start = planStartDate.split("-").map(Number);

  const startTime = Date.UTC(start[0], start[1] - 1, start[2]);

  const selectedTime = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

  const daysSinceStart = Math.floor((selectedTime - startTime) / 86400000);

  if (daysSinceStart < 0) {
    throw new Error("Selected date is before the feeding plan start date.");
  }

  // Week 1 has 9 days.
  // Weeks 2–4 have 7 days each.
  // After Week 4, continue using Week 4.
  let weekNo: number;

  if (daysSinceStart <= 8) {
    weekNo = 1;
  } else {
    weekNo = Math.min(4, 2 + Math.floor((daysSinceStart - 9) / 7));
  }

  // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6
  const weekday = date.getDay();

  const wetFoodDays = [0, 1, 3, 5];

  const dayType: FeedingDayType = wetFoodDays.includes(weekday) ? "WET_DAY" : "DRY_ONLY_DAY";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`,
    weekNo,
    dayType,
    weekday,
    weekParity: weekNo % 2 === 0 ? "EVEN" : "ODD",
  };
}
