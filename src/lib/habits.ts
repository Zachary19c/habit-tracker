export type HabitColor = "orange" | "green" | "blue" | "purple" | "pink";

export type Habit = {
  id: string;
  name: string;
  description: string;
  color: HabitColor;
  createdAt: string;
  completions: string[];
};

export type HabitStats = {
  completedToday: boolean;
  currentStreak: number;
  longestStreak: number;
};

export type SummaryStats = {
  completedToday: number;
  totalHabits: number;
  totalCompletions: number;
  weeklyCompletionRate: number;
  monthlyCompletionRate: number;
};

export type CalendarDayStatus = "complete" | "partial" | "missed" | "empty";

export type CalendarDay = {
  dateKey: string;
  completedCount: number;
  totalHabits: number;
  status: CalendarDayStatus;
};

export function getDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function calculateHabitStats(
  habit: Habit,
  todayKey = getDateKey(),
): HabitStats {
  const completions = new Set(habit.completions);
  const sortedCompletions = [...completions].sort();

  return {
    completedToday: completions.has(todayKey),
    currentStreak: countCurrentStreak(completions, todayKey),
    longestStreak: countLongestStreak(sortedCompletions),
  };
}

export function calculateSummary(
  habits: Habit[],
  todayKey = getDateKey(),
): SummaryStats {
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

export function buildCalendarDays(
  habits: Habit[],
  todayKey = getDateKey(),
  dayCount = 84,
): CalendarDay[] {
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

function calculateCompletionRate(
  habits: Habit[],
  todayKey: string,
  dayCount: number,
): number {
  if (habits.length === 0) {
    return 0;
  }

  const days = buildCalendarDays(habits, todayKey, dayCount);
  const completedSlots = days.reduce((sum, day) => sum + day.completedCount, 0);
  const possibleSlots = habits.length * dayCount;

  return Math.round((completedSlots / possibleSlots) * 100);
}

function countCurrentStreak(completions: Set<string>, todayKey: string): number {
  let streak = 0;
  let cursor = parseDateKey(todayKey);

  while (completions.has(getDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function countLongestStreak(sortedCompletions: string[]): number {
  let longest = 0;
  let current = 0;
  let previousDate: Date | null = null;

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

function getCalendarStatus(
  completedCount: number,
  totalHabits: number,
): CalendarDayStatus {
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

function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
}
