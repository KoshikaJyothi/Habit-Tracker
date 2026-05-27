import React from "react";
import {
  Award,
  CheckCircle,
  TrendingUp,
  Flame,
} from "lucide-react";

import { getLocalDateString } from "../utils/date";
import { useVaultStore } from "../stores/vaultStore";
import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-full w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-4 sm:p-6 lg:p-10";

const HEATMAP_LEVELS = {
  0: "bg-[var(--border-color)]",
  1: "bg-[var(--habit-bg-lavender)]",
  2: "bg-[var(--accent-secondary)] opacity-70",
  3: "bg-[var(--accent-primary)] opacity-80",
  4: "bg-[var(--accent-primary)] shadow-[0_0_4px_var(--accent-primary)]",
};

export default function Analytics() {
  const habits = useVaultStore(
    (s) => s.habits
  );

  const completions = useVaultStore(
    (s) => s.completions
  );

  const activeHabits = habits.filter(
    (h) => !h.isArchived
  );

  // TOTAL CHECKINS
  const getTotalCheckins = () => {
    let count = 0;

    Object.values(completions).forEach(
      (dayData) => {
        Object.keys(dayData).forEach(
          (habitId) => {
            const habit = habits.find(
              (h) => h.id === habitId
            );

            if (
              habit &&
              !habit.isArchived &&
              dayData[habitId]
            ) {
              count++;
            }
          }
        );
      }
    );

    return count;
  };

  // FIXED ADHERENCE
  const getOverallAdherence = () => {
    if (activeHabits.length === 0) {
      return 0;
    }

    let totalPossibleCheckins = 0;
    let actualCheckins = 0;

    const now = new Date();

    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    activeHabits.forEach((habit) => {
      const created = new Date(
        habit.createdAt
      );

      const createdDate = new Date(
        created.getFullYear(),
        created.getMonth(),
        created.getDate()
      );

      const current = new Date(
        createdDate
      );

      while (current <= today) {
        totalPossibleCheckins++;

        const dateStr =
          getLocalDateString(current);

        if (
          completions[dateStr]?.[habit.id]
        ) {
          actualCheckins++;
        }

        current.setDate(
          current.getDate() + 1
        );
      }
    });

    if (totalPossibleCheckins === 0) {
      return 0;
    }

    return Math.round(
      (actualCheckins /
        totalPossibleCheckins) *
        100
    );
  };

  // STREAK
  const getOverallStreak = () => {
    let streak = 0;

    let checkDate = new Date();

    for (let i = 0; i < 365; i++) {
      const dateStr =
        getLocalDateString(checkDate);

      const hasAnyChecked =
        completions[dateStr] &&
        Object.keys(
          completions[dateStr]
        ).some(
          (habitId) =>
            completions[dateStr][habitId]
        );

      if (hasAnyChecked) {
        streak++;

        checkDate.setDate(
          checkDate.getDate() - 1
        );
      } else {
        if (i === 0) {
          checkDate.setDate(
            checkDate.getDate() - 1
          );

          const yesterdayStr =
            getLocalDateString(
              checkDate
            );

          const hasYesterdayChecked =
            completions[yesterdayStr] &&
            Object.keys(
              completions[yesterdayStr]
            ).some(
              (habitId) =>
                completions[
                  yesterdayStr
                ][habitId]
            );

          if (hasYesterdayChecked) {
            continue;
          }
        }

        break;
      }
    }

    return streak;
  };

  // WEEKLY GRAPH
  const getWeeklyChartData = () => {
    const data = [];
  
    const daysLabel = [
      "Sun",
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
    ];
  
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
  
      d.setDate(d.getDate() - i);
  
      const currentDay = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
      );
  
      const dateStr =
        getLocalDateString(currentDay);
  
      let checkedCount = 0;
      let totalHabitsForDay = 0;
  
      activeHabits.forEach((habit) => {
        const createdAt = new Date(
          habit.createdAt
        );
  
        const createdDate = new Date(
          createdAt.getFullYear(),
          createdAt.getMonth(),
          createdAt.getDate()
        );
  
        // ONLY INCLUDE EXISTING HABITS
        if (currentDay >= createdDate) {
          totalHabitsForDay++;
  
          if (
            completions[dateStr]?.[
              habit.id
            ]
          ) {
            checkedCount++;
          }
        }
      });
  
      data.push({
        label:
          daysLabel[currentDay.getDay()],
        count: checkedCount,
        total: totalHabitsForDay,
        date: dateStr,
      });
    }
  
    return data;
  };
  // HEATMAP
  const getHeatmapGrid = () => {
    const currentYear =
      new Date().getFullYear();

    const startDate = new Date(
      currentYear,
      0,
      1
    );

    const endDate = new Date(
      currentYear,
      11,
      31
    );

    const startDayOfWeek =
      startDate.getDay();

    const cells = [];

    for (
      let i = 0;
      i < startDayOfWeek;
      i++
    ) {
      cells.push({ pad: true });
    }

    const d = new Date(startDate);

    while (d <= endDate) {
      const dateStr =
        getLocalDateString(d);

      let checkedCount = 0;

      if (completions[dateStr]) {
        Object.keys(
          completions[dateStr]
        ).forEach((habitId) => {
          const habit = habits.find(
            (h) => h.id === habitId
          );

          if (
            habit &&
            !habit.isArchived &&
            completions[dateStr][habitId]
          ) {
            checkedCount++;
          }
        });
      }

      let level = 0;

      if (checkedCount > 0) {
        if (checkedCount === 1)
          level = 1;
        else if (checkedCount <= 2)
          level = 2;
        else if (checkedCount <= 4)
          level = 3;
        else level = 4;
      }

      cells.push({
        pad: false,
        date: dateStr,
        count: checkedCount,
        level,
        dayLabel:
          d.toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
            }
          ),
      });

      d.setDate(d.getDate() + 1);
    }

    const weeks = [];

    let currentWeek = [];

    cells.forEach((cell) => {
      currentWeek.push(cell);

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);

        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (
        currentWeek.length < 7
      ) {
        currentWeek.push({
          pad: true,
        });
      }

      weeks.push(currentWeek);
    }

    return weeks;
  };

  const totalCheckins =
    getTotalCheckins();

  const adherenceRate =
    getOverallAdherence();

  const currentStreak =
    getOverallStreak();

  const weeklyData =
    getWeeklyChartData();

  const heatmapWeeks =
    getHeatmapGrid();

  return (
    <div
      className={cn(
        mainContentClass,
        "animate-slide"
      )}
    >
      {/* HEADER */}
      <header>
        <h1 className="title-display mb-1.5 text-3xl sm:text-4xl">
          Analytics & Trends
        </h1>

        <p className="text-sm text-[var(--text-secondary)]">
          Dive into your progress
          trends.
        </p>
      </header>

      {/* STATS */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
        <div className="glass-panel flex flex-col gap-2 p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[13px] font-medium uppercase text-[var(--text-secondary)]">
              Overall Adherence
            </span>

            <TrendingUp
              size={20}
              className="text-[var(--accent-primary)]"
            />
          </div>

          <span className="text-[32px] font-bold text-[var(--text-primary)]">
            {adherenceRate}%
          </span>
        </div>

        <div className="glass-panel flex flex-col gap-2 p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[13px] font-medium uppercase text-[var(--text-secondary)]">
              Current Streak
            </span>

            <Flame
              size={20}
              className="text-[var(--habit-coral)]"
            />
          </div>

          <span className="text-[32px] font-bold text-[var(--text-primary)]">
            {currentStreak} Days
          </span>
        </div>

        <div className="glass-panel flex flex-col gap-2 p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[13px] font-medium uppercase text-[var(--text-secondary)]">
              Total Check-ins
            </span>

            <CheckCircle
              size={20}
              className="text-[var(--habit-mint)]"
            />
          </div>

          <span className="text-[32px] font-bold text-[var(--text-primary)]">
            {totalCheckins}
          </span>
        </div>

        <div className="glass-panel flex flex-col gap-2 p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[13px] font-medium uppercase text-[var(--text-secondary)]">
              Active Habits
            </span>

            <Award
              size={20}
              className="text-[var(--habit-daffodil)]"
            />
          </div>

          <span className="text-[32px] font-bold text-[var(--text-primary)]">
            {activeHabits.length}
          </span>
        </div>
      </section>

      {/* WEEKLY */}
      <section className="glass-panel p-6 sm:p-7">
        <h2 className="mb-5 text-lg font-semibold">
          Weekly Consistency
        </h2>

        <div className="flex h-[220px] items-end justify-between gap-3 pt-5">
          {weeklyData.map((d) => {
            const fillHeight = `${
              ((d.total > 0
                ? d.count / d.total
                : 0) *
                100)
            }%`;

            return (
              <div
                key={d.date}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span className="text-sm font-semibold">
                  {d.count}
                </span>

                <div className="flex h-[150px] w-full max-w-12 items-end overflow-hidden rounded-[var(--radius-xs)] bg-[var(--bg-secondary)]">
                  <div
                    className="w-full rounded-[var(--radius-xs)] bg-gradient-to-t from-[var(--accent-primary)] to-[var(--habit-rose)] transition-all duration-500"
                    style={{
                      height:
                        fillHeight,
                    }}
                  />
                </div>

                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* HEATMAP */}
      <section className="glass-panel px-6 pt-6 pb-8 sm:px-7 sm:pt-7 sm:pb-9">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Yearly Contribution
            Heatmap
          </h2>

          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>Less</span>

            {[0, 1, 2, 3, 4].map(
              (level) => (
                <div
                  key={level}
                  className={cn(
                    "h-3 w-3 rounded-sm",
                    HEATMAP_LEVELS[
                      level
                    ]
                  )}
                />
              )
            )}

            <span>More</span>
          </div>
        </div>

        <div className="overflow-x-auto py-2">
          <table className="border-separate border-spacing-[3px]">
            <tbody>
              {[0, 1, 2, 3, 4, 5, 6].map(
                (dayIndex) => {
                  const rowLabel = [
                    "S",
                    "M",
                    "T",
                    "W",
                    "T",
                    "F",
                    "S",
                  ][dayIndex];

                  return (
                    <tr key={dayIndex}>
                      <td className="w-3 pr-2 text-right text-[9px] font-semibold text-[var(--text-secondary)]">
                        {rowLabel}
                      </td>

                      {heatmapWeeks.map(
                        (
                          week,
                          weekIndex
                        ) => {
                          const dayCell =
                            week[
                              dayIndex
                            ];

                          if (
                            !dayCell ||
                            dayCell.pad
                          ) {
                            return (
                              <td
                                key={
                                  weekIndex
                                }
                                className="h-3 w-3"
                              />
                            );
                          }

                          return (
                            <td
                              key={
                                weekIndex
                              }
                            >
                              <div
                                className={cn(
                                  "h-3 w-3 rounded-sm transition-all duration-200 hover:scale-125",
                                  HEATMAP_LEVELS[
                                    dayCell
                                      .level
                                  ]
                                )}
                                title={`${dayCell.dayLabel}: ${dayCell.count} completions`}
                              />
                            </td>
                          );
                        }
                      )}
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}