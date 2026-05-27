import React, { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Award,
} from "lucide-react";

import {
  getLocalDateString,
  isAfterToday,
} from "../utils/date";

import { useVaultStore } from "../stores/vaultStore";
import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-full w-full flex-1 flex-col gap-6 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8";

const btnSecondary =
  "flex items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-transparent px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-all duration-200 hover:bg-[var(--bg-secondary)]";

const DAY_SIZE = 56;
const STICKY_WIDTH = 240;

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function buildMonthDays(year, month) {
  const total = getDaysInMonth(year, month);

  return Array.from({ length: total }, (_, i) => {
    return new Date(year, month, i + 1);
  });
}

function getWeekDays(anchor) {
  const d = new Date(anchor);

  const day = d.getDay();

  const diff =
    d.getDate() - day + (day === 0 ? -6 : 1);

  const monday = new Date(
    d.getFullYear(),
    d.getMonth(),
    diff
  );

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);

    date.setDate(monday.getDate() + i);

    return date;
  });
}

export default function GridTracker() {
  const habits = useVaultStore((s) => s.habits);

  const completions = useVaultStore(
    (s) => s.completions
  );

  const [viewMode, setViewMode] =
    useState("weekly");

  const [viewYear, setViewYear] =
    useState(() => new Date().getFullYear());

  const [viewMonth, setViewMonth] =
    useState(() => new Date().getMonth());

  const [weekAnchor, setWeekAnchor] =
    useState(() => new Date());

  const activeHabits = habits.filter(
    (h) => !h.isArchived
  );

  const days = useMemo(() => {
    if (viewMode === "monthly") {
      return buildMonthDays(
        viewYear,
        viewMonth
      );
    }

    return getWeekDays(weekAnchor);
  }, [
    viewMode,
    viewYear,
    viewMonth,
    weekAnchor,
  ]);

  const todayStr = getLocalDateString();

  const monthLabel = new Date(
    viewYear,
    viewMonth,
    1
  ).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const weekLabel =
    days.length > 0
      ? `${days[0].toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
          }
        )} - ${days[6].toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
            year: "numeric",
          }
        )}`
      : "";

  const handlePrev = () => {
    if (viewMode === "monthly") {
      const next = new Date(
        viewYear,
        viewMonth - 1,
        1
      );

      setViewYear(next.getFullYear());
      setViewMonth(next.getMonth());
    } else {
      const d = new Date(weekAnchor);

      d.setDate(d.getDate() - 7);

      setWeekAnchor(d);
    }
  };

  const handleNext = () => {
    if (viewMode === "monthly") {
      const next = new Date(
        viewYear,
        viewMonth + 1,
        1
      );

      setViewYear(next.getFullYear());
      setViewMonth(next.getMonth());
    } else {
      const d = new Date(weekAnchor);

      d.setDate(d.getDate() + 7);

      setWeekAnchor(d);
    }
  };

  const resetToToday = () => {
    const now = new Date();

    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setWeekAnchor(now);
  };

  const getCompletionStats = (
    habitId
  ) => {
    const habit = activeHabits.find(
      (h) => h.id === habitId
    );

    if (!habit) {
      return {
        count: 0,
        total: 0,
        percentage: 0,
      };
    }

    let checkedCount = 0;
    let validDays = 0;

    const createdAt = new Date(
      habit.createdAt
    );

    createdAt.setHours(0, 0, 0, 0);

    days.forEach((day) => {
      const currentDay = new Date(day);

      currentDay.setHours(
        0,
        0,
        0,
        0
      );

      // BEFORE CREATION
      if (currentDay < createdAt) {
        return;
      }

      // FUTURE DAYS
      if (isAfterToday(currentDay)) {
        return;
      }

      validDays++;

      const dateStr =
        getLocalDateString(currentDay);

      if (
        completions[dateStr]?.[habitId]
      ) {
        checkedCount++;
      }
    });

    return {
      count: checkedCount,
      total: validDays,
      percentage:
        validDays > 0
          ? Math.round(
              (checkedCount /
                validDays) *
                100
            )
          : 0,
    };
  };

  return (
    <div
      className={cn(
        mainContentClass,
        "animate-slide"
      )}
    >
      {/* HEADER */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text-primary)]">
            Habits Grid
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Track your daily progress
          </p>
        </div>
      </header>

      {/* CONTROLS */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] transition-all hover:border-[var(--accent-primary)]"
        >
          <ChevronLeft size={20} />
        </button>

        <h2 className="min-w-[220px] text-lg sm:text-2xl font-bold">
          {viewMode === "monthly"
            ? monthLabel
            : weekLabel}
        </h2>

        <button
          type="button"
          onClick={handleNext}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] transition-all hover:border-[var(--accent-primary)]"
        >
          <ChevronRight size={20} />
        </button>

        <button
          type="button"
          onClick={resetToToday}
          className={btnSecondary}
        >
          Today
        </button>

        {/* VIEW TOGGLE */}
        <div className="ml-2 flex overflow-hidden rounded-2xl border border-[var(--border-color)]">
          <button
            type="button"
            onClick={() =>
              setViewMode("weekly")
            }
            className={cn(
              "px-4 py-2 text-sm font-semibold transition-all",
              viewMode === "weekly"
                ? "bg-[var(--accent-primary)] text-white"
                : "bg-transparent text-[var(--text-primary)]"
            )}
          >
            Weekly
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode("monthly")
            }
            className={cn(
              "px-4 py-2 text-sm font-semibold transition-all",
              viewMode === "monthly"
                ? "bg-[var(--accent-primary)] text-white"
                : "bg-transparent text-[var(--text-primary)]"
            )}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* EMPTY STATE */}
      {activeHabits.length === 0 ? (
        <div className="glass-panel flex flex-col items-center gap-4 p-12 text-center">
          <p className="text-[var(--text-secondary)]">
            No active habits found.
          </p>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-4 sm:p-6">
          {/* SCROLL AREA */}
          <div className="relative overflow-x-auto overflow-y-visible pb-4">
            <div className="relative isolate min-w-max">
              {/* HEADER */}
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: `${STICKY_WIDTH}px repeat(${days.length}, ${DAY_SIZE}px) 100px`,
                }}
              >
                {/* STICKY HEADER */}
                <div className="sticky left-0 z-[120] flex h-12 w-[240px] items-center bg-[var(--bg-primary)] px-4 py-4 text-sm font-bold uppercase text-[var(--text-secondary)] shadow-[20px_0_30px_rgba(0,0,0,0.18)] backdrop-blur-xl">
                  Habit
                </div>

                {/* DAYS */}
                {days.map((day) => {
                  const dateStr =
                    getLocalDateString(day);

                  const isToday =
                    dateStr === todayStr;

                  return (
                    <div
                      key={dateStr}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        {day.toLocaleDateString(
                          "en-US",
                          {
                            weekday:
                              "short",
                          }
                        )}
                      </span>

                      <div
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold",
                          isToday
                            ? "bg-[var(--accent-primary)] text-white"
                            : "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                        )}
                      >
                        {day.getDate()}
                      </div>
                    </div>
                  );
                })}

                {/* DONE */}
                <div className="flex items-center justify-center text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Done
                </div>
              </div>

              {/* HABIT ROWS */}
              {activeHabits.map((habit) => {
                const stats =
                  getCompletionStats(
                    habit.id
                  );

                const color =
                  habit.color ||
                  "lavender";

                return (
                  <div
                    key={habit.id}
                    className="mt-4 grid gap-3"
                    style={{
                      gridTemplateColumns: `${STICKY_WIDTH}px repeat(${days.length}, ${DAY_SIZE}px) 100px`,
                    }}
                  >
                    {/* STICKY HABIT NAME */}
                    <div className="sticky left-0 z-[110] flex h-12 w-[240px] items-center gap-3 rounded-2xl bg-[var(--bg-primary)] px-4 py-4 shadow-[20px_0_30px_rgba(0,0,0,0.18)] backdrop-blur-xl">
                      <div
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: `var(--habit-${color})`,
                        }}
                      />

                      <span className="truncate text-sm sm:text-base font-semibold">
                        {habit.name}
                      </span>
                    </div>

                    {/* VIEW ONLY CELLS */}
                    {days.map((day) => {
                      const dateStr =
                        getLocalDateString(
                          day
                        );

                      const isChecked =
                        Boolean(
                          completions[
                            dateStr
                          ]?.[habit.id]
                        );

                      const isFuture =
                        isAfterToday(day);

                      const createdAt =
                        new Date(
                          habit.createdAt
                        );

                      createdAt.setHours(
                        0,
                        0,
                        0,
                        0
                      );

                      const currentDay =
                        new Date(day);

                      currentDay.setHours(
                        0,
                        0,
                        0,
                        0
                      );

                      const isBeforeCreation =
                        currentDay <
                        createdAt;

                      const isDisabled =
                        isFuture ||
                        isBeforeCreation;

                      return (
                        <div
                          key={`${habit.id}-${dateStr}`}
                          className="flex items-center justify-center"
                        >
                          <div
                            className={cn(
                              "h-12 w-12 rounded-2xl border-2 transition-all duration-200",
                              isChecked
                                ? "border-transparent"
                                : "border-[var(--border-color)] bg-[var(--bg-secondary)]",
                              isDisabled &&
                                "opacity-20"
                            )}
                            style={
                              isChecked
                                ? {
                                    backgroundColor: `var(--habit-${color})`,
                                    borderColor: `var(--habit-${color})`,
                                    boxShadow: `0 4px 12px var(--habit-bg-${color})`,
                                  }
                                : undefined
                            }
                          />
                        </div>
                      );
                    })}

                    {/* STATS */}
                    <div className="flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1 text-sm font-bold">
                        <Award
                          size={15}
                          className="text-[var(--accent-primary)]"
                        />

                        {
                          stats.percentage
                        }
                        %
                      </div>

                      <span className="text-[11px] text-[var(--text-secondary)]">
                        {stats.count}/
                        {stats.total}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}