"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  buildCalendarDays,
  calculateHabitStats,
  calculateSummary,
  getDateKey,
  type CalendarDay,
  type Habit,
  type HabitColor,
} from "@/lib/habits";

const STORAGE_KEY = "habit-tracker:habits:v2";

const colorStyles: Record<
  HabitColor,
  {
    chip: string;
    dot: string;
    ring: string;
    soft: string;
  }
> = {
  orange: {
    chip: "bg-orange-100 text-orange-700",
    dot: "bg-orange-500",
    ring: "border-orange-500 text-orange-600",
    soft: "bg-orange-50",
  },
  green: {
    chip: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
    ring: "border-emerald-500 text-emerald-600",
    soft: "bg-emerald-50",
  },
  blue: {
    chip: "bg-sky-100 text-sky-700",
    dot: "bg-sky-500",
    ring: "border-sky-500 text-sky-600",
    soft: "bg-sky-50",
  },
  purple: {
    chip: "bg-violet-100 text-violet-700",
    dot: "bg-violet-500",
    ring: "border-violet-500 text-violet-600",
    soft: "bg-violet-50",
  },
  pink: {
    chip: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
    ring: "border-rose-500 text-rose-600",
    soft: "bg-rose-50",
  },
};

type HabitForm = {
  name: string;
  description: string;
  color: HabitColor;
};

const emptyForm: HabitForm = {
  name: "",
  description: "",
  color: "orange",
};

export default function Home() {
  const todayKey = useMemo(() => getDateKey(), []);
  const [habits, setHabits] = useState<Habit[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const savedHabits = window.localStorage.getItem(STORAGE_KEY);

    return savedHabits ? (JSON.parse(savedHabits) as Habit[]) : [];
  });
  const [form, setForm] = useState<HabitForm>(emptyForm);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [calendarPage, setCalendarPage] = useState(0);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  const summary = calculateSummary(habits, todayKey);
  const calendarEndKey = getRelativeDateKey(todayKey, calendarPage * -84);
  const calendarDays = buildCalendarDays(habits, calendarEndKey, 84);
  const calendarRangeLabel = `${formatShortDate(calendarDays[0]?.dateKey)} - ${formatShortDate(calendarEndKey)}`;
  const completionPercentage =
    summary.totalHabits === 0
      ? 0
      : Math.round((summary.completedToday / summary.totalHabits) * 100);
  const featuredHabits = habits.slice(0, 4);
  const streakDays = buildCalendarDays(habits, todayKey, 6);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      return;
    }

    if (editingHabitId) {
      setHabits((currentHabits) =>
        currentHabits.map((habit) =>
          habit.id === editingHabitId
            ? {
                ...habit,
                name: trimmedName,
                description: form.description.trim(),
                color: form.color,
              }
            : habit,
        ),
      );
    } else {
      setHabits((currentHabits) => [
        {
          id: createId(),
          name: trimmedName,
          description: form.description.trim() || "Build this routine daily",
          color: form.color,
          createdAt: todayKey,
          completions: [],
        },
        ...currentHabits,
      ]);
    }

    resetForm();
  }

  function startEditing(habit: Habit) {
    setEditingHabitId(habit.id);
    setForm({
      name: habit.name,
      description: habit.description,
      color: habit.color,
    });
    setIsFormOpen(true);
  }

  function deleteHabit(habitId: string) {
    setHabits((currentHabits) =>
      currentHabits.filter((habit) => habit.id !== habitId),
    );
  }

  function toggleToday(habitId: string) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) => {
        if (habit.id !== habitId) {
          return habit;
        }

        const completedToday = habit.completions.includes(todayKey);

        return {
          ...habit,
          completions: completedToday
            ? habit.completions.filter((dateKey) => dateKey !== todayKey)
            : [...habit.completions, todayKey].sort(),
        };
      }),
    );
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingHabitId(null);
    setIsFormOpen(false);
  }

  return (
    <main className="min-h-screen px-5 py-8 text-slate-950 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="grid gap-5 pb-6 sm:grid-cols-[1fr_auto] sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-500">
              Habit Tracker
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Build consistency, one day at a time.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Track habits, streaks, and consistency patterns in a few seconds
              each day. Focus on showing up, not being perfect.
            </p>
          </div>

          <button
            className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600 sm:justify-self-end"
            onClick={() => {
              setIsFormOpen(true);
              setEditingHabitId(null);
              setForm(emptyForm);
            }}
            type="button"
          >
            + New Habit
          </button>
        </header>

        {isFormOpen ? (
          <section className="mb-6 rounded-[2rem] border border-orange-100 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-950">
                  {editingHabitId ? "Edit habit" : "Create a new habit"}
                </h2>
                <p className="text-sm text-slate-500">
                  Keep it simple so it only takes a second to check off.
                </p>
              </div>
              <button
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600"
                onClick={resetForm}
                type="button"
              >
                Cancel
              </button>
            </div>

            <form
              className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
              onSubmit={handleSubmit}
            >
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Habit name
                <input
                  className="rounded-2xl border border-slate-200 px-4 py-3 font-medium outline-none transition focus:border-orange-400"
                  onChange={(event) =>
                    setForm((currentForm) => ({
                      ...currentForm,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Morning walk"
                  value={form.name}
                />
              </label>

              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Description
                <input
                  className="rounded-2xl border border-slate-200 px-4 py-3 font-medium outline-none transition focus:border-orange-400"
                  onChange={(event) =>
                    setForm((currentForm) => ({
                      ...currentForm,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Move for 20 minutes"
                  value={form.description}
                />
              </label>

              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Color
                <div className="relative mr-8 inline-flex w-fit items-center">
                  <select
                    className="appearance-none rounded-2xl border border-slate-200 py-3 pl-4 pr-7 font-medium capitalize outline-none transition focus:border-orange-400"
                    onChange={(event) =>
                      setForm((currentForm) => ({
                        ...currentForm,
                        color: event.target.value as HabitColor,
                      }))
                    }
                    value={form.color}
                  >
                    {Object.keys(colorStyles).map((color) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                    fill="none"
                    height="14"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                    width="14"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </label>

              <button
                className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white md:col-start-3"
                type="submit"
              >
                {editingHabitId ? "Save Changes" : "Create Habit"}
              </button>
            </form>
          </section>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <TodayProgressCard
            completionPercentage={completionPercentage}
            habits={featuredHabits}
            onDelete={deleteHabit}
            onEdit={startEditing}
            onToggle={toggleToday}
            todayKey={todayKey}
            totalCompleted={summary.completedToday}
            totalHabits={summary.totalHabits}
          />

          <div className="grid gap-5">
            <SummaryCard summary={summary} />
            <StreakMomentumCard days={streakDays} />
          </div>
        </section>

        <section className="mt-5 rounded-[2rem] border border-slate-100 bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-950">
                Consistency Calendar
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Green means fully completed, orange means partial, gray means
                missed.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-black text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                onClick={() =>
                  setCalendarPage((currentPage) => currentPage + 1)
                }
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-black text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={calendarPage === 0}
                onClick={() =>
                  setCalendarPage((currentPage) => Math.max(0, currentPage - 1))
                }
                type="button"
              >
                Next
              </button>
              <p className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                {calendarPage === 0 ? "Last 12 weeks" : calendarRangeLabel}
              </p>
            </div>
          </div>

          <CalendarHeatmap days={calendarDays} />
        </section>
      </div>
    </main>
  );
}

function TodayProgressCard({
  completionPercentage,
  habits,
  onDelete,
  onEdit,
  onToggle,
  todayKey,
  totalCompleted,
  totalHabits,
}: {
  completionPercentage: number;
  habits: Habit[];
  onDelete: (habitId: string) => void;
  onEdit: (habit: Habit) => void;
  onToggle: (habitId: string) => void;
  todayKey: string;
  totalCompleted: number;
  totalHabits: number;
}) {
  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-950">
            Today&apos;s Progress
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {totalCompleted} of {totalHabits} habits completed
          </p>
        </div>
        <p className="text-5xl font-black leading-none text-orange-500">
          {completionPercentage}%
        </p>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-orange-100">
        <div
          className="h-full rounded-full bg-orange-500 transition-all"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {habits.map((habit) => {
          const stats = calculateHabitStats(habit, todayKey);
          const styles = colorStyles[habit.color];

          return (
            <article
              className={`rounded-3xl border border-slate-100 p-4 ${styles.soft}`}
              key={habit.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${styles.dot}`} />
                    <h3 className="font-black text-slate-950">{habit.name}</h3>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {habit.description}
                  </p>
                </div>
                <button
                  className={`h-9 w-9 rounded-full border-2 bg-white text-sm font-black ${styles.ring}`}
                  onClick={() => onToggle(habit.id)}
                  type="button"
                >
                  {stats.completedToday ? "✓" : ""}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-2xl font-black text-slate-950">
                    {stats.currentStreak}
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    current streak
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-950">
                    {stats.longestStreak}
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    longest streak
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-slate-600"
                  onClick={() => onEdit(habit)}
                  type="button"
                >
                  Edit
                </button>
                <button
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-red-500"
                  onClick={() => onDelete(habit.id)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SummaryCard({ summary }: { summary: ReturnType<typeof calculateSummary> }) {
  return (
    <section className="rounded-[2rem] bg-slate-950 p-5 text-white sm:p-6">
      <p className="text-sm font-bold text-slate-400">Weekly completion</p>
      <p className="mt-2 text-5xl font-black">{summary.weeklyCompletionRate}%</p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-orange-500"
          style={{ width: `${summary.weeklyCompletionRate}%` }}
        />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-300">
        <div>
          <p className="text-2xl font-black text-white">
            {summary.monthlyCompletionRate}%
          </p>
          <p>monthly rate</p>
        </div>
        <div>
          <p className="text-2xl font-black text-white">
            {summary.totalCompletions}
          </p>
          <p>total completed</p>
        </div>
      </div>
    </section>
  );
}

function StreakMomentumCard({ days }: { days: CalendarDay[] }) {
  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-4 sm:p-5">
      <div className="rounded-[1.5rem] border border-slate-100 bg-white p-3 shadow-[0_18px_38px_rgba(15,23,42,0.10)]">
        <div className="grid grid-cols-6 gap-2 text-center">
          {days.map((day) => (
            <div key={day.dateKey}>
              <div
                className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-black ${getStreakDayClasses(day)}`}
              >
                {day.status === "complete"
                  ? "✓"
                  : day.status === "partial"
                    ? "✦"
                    : ""}
              </div>
              <p className="text-[0.68rem] font-black text-slate-800">
                {formatWeekday(day.dateKey)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pb-1 pt-6">
        <h2 className="text-2xl font-black text-slate-950">
          Maintain your streaks
        </h2>
        <p className="mt-3 text-base leading-7 text-slate-500">
          Stay motivated by building streaks and celebrating your commitment to
          growth.
        </p>
      </div>
    </section>
  );
}

function CalendarHeatmap({ days }: { days: CalendarDay[] }) {
  return (
    <div>
      <div className="grid grid-cols-7 gap-2 sm:grid-cols-14 lg:grid-cols-21 xl:grid-cols-28">
        {days.map((day) => (
          <div
            className={`aspect-square rounded-md ${getCalendarClasses(day)}`}
            key={day.dateKey}
            title={`${day.dateKey}: ${day.completedCount}/${day.totalHabits} habits`}
          />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
        <LegendItem className="bg-emerald-500" label="Complete" />
        <LegendItem className="bg-orange-300" label="Partial" />
        <LegendItem className="bg-slate-200" label="Missed" />
      </div>
    </div>
  );
}

function LegendItem({
  className,
  label,
}: {
  className: string;
  label: string;
}) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded-sm ${className}`} />
      {label}
    </span>
  );
}

function getCalendarClasses(day: CalendarDay): string {
  if (day.status === "complete") {
    return "bg-emerald-500";
  }

  if (day.status === "partial") {
    return "bg-orange-300";
  }

  if (day.status === "empty") {
    return "bg-slate-100";
  }

  return "bg-slate-200";
}

function getStreakDayClasses(day: CalendarDay): string {
  if (day.status === "complete") {
    return "border-emerald-500 bg-emerald-50 text-emerald-600";
  }

  if (day.status === "partial") {
    return "border-emerald-500 bg-white text-emerald-600";
  }

  return "border-slate-200 bg-slate-50 text-slate-300";
}

function formatWeekday(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(
    new Date(year, month - 1, day),
  );
}

function formatShortDate(dateKey?: string): string {
  if (!dateKey) {
    return "";
  }

  const [year, month, day] = dateKey.split("-").map(Number);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

function getRelativeDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);

  return getDateKey(date);
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? String(Date.now());
}
