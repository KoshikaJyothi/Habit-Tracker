import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Edit3, Award } from "lucide-react";
import { getLocalDateString } from "../utils/date";
import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-screen w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-10 transition-[padding] duration-300 max-lg:mt-[60px] max-lg:h-[calc(100vh-60px)] max-lg:p-6";

const pillBase =
  "cursor-pointer rounded-[var(--radius-lg)] border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--text-secondary)] hover:text-[var(--text-primary)]";

const btnSecondary =
  "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-transparent px-3.5 py-2 text-[13px] font-semibold text-[var(--text-primary)] transition-all duration-200 hover:bg-[var(--bg-secondary)]";

export default function GridTracker({
  habits = [],
  completions = {},
  onToggleHabit,
  onEditHabit
}) {
  const [viewMode, setViewMode] = useState("monthly");
  const [currentDate, setCurrentDate] = useState(new Date());

  const activeHabits = habits.filter(h => !h.isArchived);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const formatMonthName = (date) => {
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  const getDaysArrayForMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysCount = getDaysInMonth(date);
    const days = [];
    for (let i = 1; i <= daysCount; i++) {
      const d = new Date(year, month, i);
      days.push(d);
    }
    return days;
  };

  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const getDaysArrayForWeek = (date) => {
    const startOfWeek = getStartOfWeek(date);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "monthly") {
      newDate.setMonth(currentDate.getMonth() - 1);
    } else {
      newDate.setDate(currentDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "monthly") {
      newDate.setMonth(currentDate.getMonth() + 1);
    } else {
      newDate.setDate(currentDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  const resetToToday = () => {
    setCurrentDate(new Date());
  };

  const getWeekRangeLabel = (dates) => {
    if (dates.length === 0) return "";
    const options = { month: "short", day: "numeric" };
    const startStr = dates[0].toLocaleDateString("en-US", options);
    const endStr = dates[6].toLocaleDateString("en-US", { ...options, year: "numeric" });
    return `${startStr} — ${endStr}`;
  };

  const days = viewMode === "monthly"
    ? getDaysArrayForMonth(currentDate)
    : getDaysArrayForWeek(currentDate);

  const todayStr = getLocalDateString();

  const getCompletionStats = (habitId) => {
    let checkedCount = 0;
    days.forEach((day) => {
      const dateStr = getLocalDateString(day);
      if (completions[dateStr] && completions[dateStr][habitId]) {
        checkedCount++;
      }
    });
    return {
      count: checkedCount,
      percentage: days.length > 0 ? Math.round((checkedCount / days.length) * 100) : 0
    };
  };

  return (
    <div className={cn(mainContentClass, "animate-slide gap-6")}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="title-display mb-1.5 text-[36px]">Habits Grid</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            The classic paper tracker layout. Click cells to mark completions on previous or current days.
          </p>
        </div>

        <div className="flex rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1">
          <button
            onClick={() => setViewMode("monthly")}
            className={cn(
              pillBase,
              "border-none rounded-[var(--radius-xs)] px-4 py-1.5",
              viewMode === "monthly" && "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white hover:text-white"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setViewMode("weekly")}
            className={cn(
              pillBase,
              "border-none rounded-[var(--radius-xs)] px-4 py-1.5",
              viewMode === "weekly" && "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white hover:text-white"
            )}
          >
            Weekly
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrev}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-secondary)]"
            aria-label="Previous"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="min-w-[160px] text-center text-lg">
            {viewMode === "monthly" ? formatMonthName(currentDate) : getWeekRangeLabel(days)}
          </h2>
          <button
            onClick={handleNext}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-secondary)]"
            aria-label="Next"
          >
            <ChevronRight size={18} />
          </button>
          <button onClick={resetToToday} className={cn(btnSecondary, "w-auto")}>
            Today
          </button>
        </div>
      </div>

      {activeHabits.length === 0 ? (
        <div className="glass-panel flex flex-col items-center gap-4 p-16 text-center">
          <p className="text-[var(--text-secondary)]">No active habits found. Please add a habit to display the grid tracker.</p>
        </div>
      ) : (
        <div className="glass-panel p-7">
          <div className="overflow-x-auto pb-2">
            <table className="w-full border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="min-w-[180px] px-2 py-2 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">
                    Habit Name
                  </th>
                  {days.map((day) => {
                    const isToday = getLocalDateString(day) === todayStr;
                    return (
                      <th
                        key={day.getTime()}
                        className={cn(
                          "min-w-8 px-1 py-2 text-center text-[11px] font-semibold uppercase",
                          isToday ? "font-bold text-[var(--accent-primary)]" : "font-medium text-[var(--text-secondary)]"
                        )}
                      >
                        {viewMode === "monthly" ? (
                          <div>{day.getDate()}</div>
                        ) : (
                          <div>
                            <div>{day.toLocaleDateString("en-US", { weekday: "narrow" })}</div>
                            <div className="mt-0.5 text-[10px]">{day.getDate()}</div>
                          </div>
                        )}
                      </th>
                    );
                  })}
                  <th className="min-w-20 px-1 py-2 text-center text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
                    Completion
                  </th>
                </tr>
              </thead>
              <tbody>
                {activeHabits.map((habit) => {
                  const stats = getCompletionStats(habit.id);
                  return (
                    <tr key={habit.id}>
                      <td className="px-2 py-2">
                        <div className="flex w-full items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ backgroundColor: `var(--habit-${habit.color || "lavender"})` }}
                            />
                            <span className="text-sm font-semibold text-[var(--text-primary)]">{habit.name}</span>
                          </div>
                          <button
                            onClick={() => onEditHabit(habit)}
                            className="flex cursor-pointer items-center self-center border-none bg-transparent p-1 text-[var(--text-secondary)]"
                            title="Edit habit details"
                          >
                            <Edit3 size={14} />
                          </button>
                        </div>
                      </td>

                      {days.map((day) => {
                        const dateStr = getLocalDateString(day);
                        const isChecked = completions[dateStr] && completions[dateStr][habit.id];
                        const isFuture = day > new Date();

                        return (
                          <td key={day.getTime()} className="text-center">
                            <button
                              onClick={() => !isFuture && onToggleHabit(dateStr, habit.id)}
                              className={cn(
                                "h-8 w-8 cursor-pointer rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-all duration-200",
                                !isFuture && "hover:scale-110 hover:border-[var(--text-secondary)]",
                                isChecked && "scale-100 border-transparent shadow-[0_2px_6px_var(--habit-bg-lavender)]",
                                isFuture && "cursor-not-allowed opacity-30 hover:scale-100 hover:border-[var(--border-color)]"
                              )}
                              style={
                                isChecked
                                  ? {
                                      backgroundColor: `var(--habit-${habit.color || "lavender"})`,
                                      borderColor: `var(--habit-${habit.color || "lavender"})`,
                                      boxShadow: `0 2px 6px var(--habit-bg-${habit.color || "lavender"})`,
                                    }
                                  : undefined
                              }
                              disabled={isFuture}
                              aria-label={`Mark completion for date ${dateStr} for habit ${habit.name}`}
                            />
                          </td>
                        );
                      })}

                      <td className="text-center">
                        <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold">
                          <Award size={14} className="text-[var(--accent-primary)]" />
                          <span>{stats.percentage}%</span>
                          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                            ({stats.count}/{days.length})
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
