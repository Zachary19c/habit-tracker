import { describe, expect, it } from "vitest";
import {
  buildCalendarDays,
  calculateHabitStats,
  calculateSummary,
  getDateKey,
  type Habit,
} from "./habits";

const habits: Habit[] = [
  {
    id: "walk",
    name: "Morning walk",
    description: "Move for 20 minutes",
    color: "orange",
    createdAt: "2026-05-01",
    completions: [
      "2026-06-01",
      "2026-06-02",
      "2026-06-03",
      "2026-06-05",
      "2026-06-06",
    ],
  },
  {
    id: "read",
    name: "Read",
    description: "Read 20 minutes",
    color: "green",
    createdAt: "2026-05-01",
    completions: ["2026-06-03", "2026-06-04", "2026-06-06"],
  },
];

describe("habit calculations", () => {
  it("formats dates as stable local date keys", () => {
    expect(getDateKey(new Date(2026, 5, 6))).toBe("2026-06-06");
  });

  it("calculates current and longest streaks for a habit", () => {
    const stats = calculateHabitStats(habits[0], "2026-06-06");

    expect(stats.currentStreak).toBe(2);
    expect(stats.longestStreak).toBe(3);
    expect(stats.completedToday).toBe(true);
  });

  it("calculates dashboard summary metrics", () => {
    const summary = calculateSummary(habits, "2026-06-06");

    expect(summary.completedToday).toBe(2);
    expect(summary.totalHabits).toBe(2);
    expect(summary.totalCompletions).toBe(8);
    expect(summary.weeklyCompletionRate).toBe(57);
    expect(summary.monthlyCompletionRate).toBe(13);
  });

  it("builds calendar days with missed, partial, and complete statuses", () => {
    const days = buildCalendarDays(habits, "2026-06-06", 7);

    expect(days).toHaveLength(7);
    expect(days.find((day) => day.dateKey === "2026-06-06")?.status).toBe(
      "complete",
    );
    expect(days.find((day) => day.dateKey === "2026-06-05")?.status).toBe(
      "partial",
    );
    expect(days.find((day) => day.dateKey === "2026-05-31")?.status).toBe(
      "missed",
    );
  });
});
