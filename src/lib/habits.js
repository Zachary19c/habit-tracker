export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function calculateHabitStats(habit, todayKey = getDateKey()) {
  const completions = new Set(habit.completions);
  const sortedCompletions = [...completions].sort();

  return {
    completedToday: completions.has(todayKey),
    currentStreak: countCurrentStreak(completions, todayKey),
    longestStreak: countLongestStreak(sortedCompletions),
  };
}

export function calculateSummary(habits, todayKey = getDateKey()) {
  const totalHabits = habits.length;
  const completedToday = habits.filter((habit) =>
    habit.completions.includes(todayKey),
  ).length;
  const totalCompletions = habits.reduce(
    (sum, habit) => sum + habit.completions.length,
    0,
  );

  return {
    completedToday,
    totalHabits,
    totalCompletions,
    weeklyCompletionRate: calculateCompletionRate(habits, todayKey, 7),
    monthlyCompletionRate: calculateCompletionRate(habits, todayKey, 30),
  };
}

export function buildCalendarDays(habits, todayKey = getDateKey(), dayCount = 84) {
  return Array.from({ length: dayCount }, (_, index) => {
    const date = addDays(parseDateKey(todayKey), index - dayCount + 1);
    const dateKey = getDateKey(date);
    const completedCount = habits.filter((habit) =>
      habit.completions.includes(dateKey),
    ).length;

    return {
      dateKey,
      completedCount,
      totalHabits: habits.length,
      status: getCalendarStatus(completedCount, habits.length),
    };
  });
}

function calculateCompletionRate(habits, todayKey, dayCount) {
  if (habits.length === 0) {
    return 0;
  }

  const days = buildCalendarDays(habits, todayKey, dayCount);
  const completedSlots = days.reduce((sum, day) => sum + day.completedCount, 0);
  const possibleSlots = habits.length * dayCount;

  return Math.round((completedSlots / possibleSlots) * 100);
}

function countCurrentStreak(completions, todayKey) {
  let streak = 0;
  let cursor = parseDateKey(todayKey);

  while (completions.has(getDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function countLongestStreak(sortedCompletions) {
  let longest = 0;
  let current = 0;
  let previousDate = null;

  for (const dateKey of sortedCompletions) {
    const date = parseDateKey(dateKey);
    const isConsecutive =
      previousDate !== null && getDateKey(addDays(previousDate, 1)) === dateKey;

    current = isConsecutive ? current + 1 : 1;
    longest = Math.max(longest, current);
    previousDate = date;
  }

  return longest;
}

function getCalendarStatus(completedCount, totalHabits) {
  if (totalHabits === 0) {
    return "empty";
  }

  if (completedCount === 0) {
    return "missed";
  }

  if (completedCount === totalHabits) {
    return "complete";
  }

  return "partial";
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
}
