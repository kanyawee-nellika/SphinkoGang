
export type FeedingDayType = 'WET_DAY' | 'DRY_ONLY_DAY';

export type FeedingDayInfo = {
  date: string;
  weekNo: number;
  dayType: FeedingDayType;
  weekday: number;
  weekParity: 'ODD' | 'EVEN';
};

export function getFeedingDayInfo(
  selectedDate: Date,
  planStartDate: string
): FeedingDayInfo {
  // Convert dates to calendar-day numbers
  // This avoids problems with hours and minutes.
  const start = planStartDate.split('-').map(Number);

  const startTime = Date.UTC(
    start[0],
    start[1] - 1,
    start[2]
  );

  const selectedTime = Date.UTC(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate()
  );

  const daysSinceStart = Math.floor(
    (selectedTime - startTime) / 86400000
  );

  if (daysSinceStart < 0) {
    throw new Error('Selected date is before the feeding plan start date.');
  }

  // Week 1 has 9 days.
  // Weeks 2–4 have 7 days each.
  // After Week 4, continue using Week 4.
  let weekNo: number;

  if (daysSinceStart <= 8) {
    weekNo = 1;
  } else {
    weekNo = Math.min(
      4,
      2 + Math.floor((daysSinceStart - 9) / 7)
    );
  }

  // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6
  const weekday = selectedDate.getDay();

  const wetFoodDays = [0, 1, 3, 5];

  const dayType: FeedingDayType = wetFoodDays.includes(weekday)
    ? 'WET_DAY'
    : 'DRY_ONLY_DAY';

  const year = selectedDate.getFullYear();
  const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
  const day = String(selectedDate.getDate()).padStart(2, '0');

  return {
    date: `${year}-${month}-${day}`,
    weekNo,
    dayType,
    weekday,
    weekParity: weekNo % 2 === 0 ? 'EVEN' : 'ODD',
  };
}
