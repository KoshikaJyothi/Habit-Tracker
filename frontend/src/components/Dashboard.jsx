import React, { useState } from "react";

import {
  Plus,
  Check,
  Flame,
  Calendar,
  Pause,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { getQuoteForDate } from "../utils/quotes";
import { getLocalDateString } from "../utils/date";

import { useVaultStore } from "../stores/vaultStore";
import { useUIStore } from "../stores/uiStore";

import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-screen w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-10 transition-[padding] duration-300 max-lg:mt-[60px] max-lg:h-[calc(100vh-60px)] max-lg:p-6";

export default function Dashboard() {
  const habits = useVaultStore(
    (s) => s.habits
  );

  const completions = useVaultStore(
    (s) => s.completions
  );

  const userName = useVaultStore(
    (s) => s.userName
  );

  const toggleHabit = useVaultStore(
    (s) => s.toggleHabit
  );

  const saveHabit = useVaultStore(
    (s) => s.saveHabit
  );

  const deleteHabit = useVaultStore(
    (s) => s.deleteHabit
  );

  const openAddHabit = useUIStore(
    (s) => s.openAddHabit
  );

  const [showPaused, setShowPaused] =
    useState(false);

  const today =
    getLocalDateString();

  const dateFormatted =
    new Date().toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        month: "short",
        day: "numeric",
      }
    );

  // GREETING
  const getGreeting = () => {
    const hours =
      new Date().getHours();

    if (hours < 12)
      return "Good morning";

    if (hours < 17)
      return "Good afternoon";

    return "Good evening";
  };

  // HABITS
  const activeHabits =
    habits.filter(
      (h) => !h.isArchived
    );

  const pausedHabits =
    habits.filter(
      (h) => h.isArchived
    );

  // COMPLETION
  const completedTodayCount =
    activeHabits.reduce(
      (acc, habit) => {
        const isCompleted =
          completions[today] &&
          completions[today][
            habit.id
          ];

        return (
          acc +
          (isCompleted ? 1 : 0)
        );
      },
      0
    );

  const totalHabitsCount =
    activeHabits.length;

  const completionPercentage =
    totalHabitsCount > 0
      ? Math.round(
          (completedTodayCount /
            totalHabitsCount) *
            100
        )
      : 0;

  // PROGRESS RING
  const radius = 70;

  const strokeWidth = 10;

  const circumference =
    2 * Math.PI * radius;

  const strokeDashoffset =
    circumference -
    (completionPercentage /
      100) *
      circumference;

  const quote =
    getQuoteForDate(today);

  // STREAK
  const getHabitStreak = (
    habitId
  ) => {
    let streak = 0;

    let checkDate =
      new Date();

    for (let i = 0; i < 365; i++) {
      const dateString =
        getLocalDateString(
          checkDate
        );

      if (
        completions[
          dateString
        ] &&
        completions[
          dateString
        ][habitId]
      ) {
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

          if (
            completions[
              yesterdayStr
            ] &&
            completions[
              yesterdayStr
            ][habitId]
          ) {
            continue;
          }
        }

        break;
      }
    }

    return streak;
  };

  // PAUSE
  const handlePauseHabit = (
    habit
  ) => {
    const confirmPause =
      window.confirm(
        `Pause "${habit.name}"?`
      );

    if (!confirmPause) return;

    saveHabit({
      ...habit,
      isArchived: true,
    });
  };

  // RESUME
  const handleResumeHabit = (
    habit
  ) => {
    saveHabit({
      ...habit,
      isArchived: false,
    });
  };

  // DELETE
  const handleDeleteHabit = (
    habit
  ) => {
    const confirmDelete =
      window.confirm(
        `Delete "${habit.name}" permanently?`
      );

    if (!confirmDelete) return;

    deleteHabit(habit.id);
  };

  const btnPrimary =
    "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-none bg-[var(--accent-primary)] px-5 py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[var(--shadow-glow)]";

  return (
    <div
      className={cn(
        mainContentClass,
        "animate-slide"
      )}
    >
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="title-display mb-1.5 text-[36px]">
            {getGreeting()},{" "}
            {userName}
          </h1>

          <p className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
            <Calendar size={16} />
            {dateFormatted}
          </p>
        </div>

        <button
          className={cn(
            btnPrimary,
            "w-auto"
          )}
          onClick={
            openAddHabit
          }
        >
          <Plus size={18} />
          Add New Habit
        </button>
      </header>

      {/* MAIN */}
      <div className="grid grid-cols-[2fr_1fr] gap-8 max-[900px]:grid-cols-1">
        {/* HABITS */}
        <section className="flex flex-col gap-6">
          {/* TITLE */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl">
              Today's Checklist
            </h2>

            <span className="text-[13px] font-medium text-[var(--text-secondary)]">
              {
                completedTodayCount
              }{" "}
              of{" "}
              {totalHabitsCount}{" "}
              completed
            </span>
          </div>

          {/* EMPTY */}
          {activeHabits.length ===
          0 ? (
            <div className="glass-panel flex flex-col items-center gap-4 p-12 text-center">
              <p className="text-[var(--text-secondary)]">
                No habits created
                yet. Start your
                journey by setting
                up a new habit!
              </p>

              <button
                className={cn(
                  btnPrimary,
                  "w-auto"
                )}
                onClick={
                  openAddHabit
                }
              >
                Create Your First
                Habit
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {activeHabits.map(
                (habit) => {
                  const isChecked =
                    completions[
                      today
                    ] &&
                    completions[
                      today
                    ][habit.id];

                  const streak =
                    getHabitStreak(
                      habit.id
                    );

                  return (
                    <div
                      key={
                        habit.id
                      }
                      className="glass-panel glass-panel-hover flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-6 py-[18px] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
                    >
                      {/* LEFT */}
                      <div className="flex items-center gap-4">
                        <div
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: `var(--habit-${
                              habit.color ||
                              "lavender"
                            })`,
                          }}
                        />

                        <div className="flex flex-col">
                          <span className="text-base font-semibold text-[var(--text-primary)]">
                            {
                              habit.name
                            }
                          </span>

                          {habit.description && (
                            <span className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {
                                habit.description
                              }
                            </span>
                          )}
                        </div>
                      </div>

                      {/* RIGHT */}
                      <div className="flex items-center gap-3">
                        {/* STREAK */}
                        {streak >
                          0 && (
                          <div className="flex items-center gap-1 text-sm font-semibold text-[var(--habit-coral)]">
                            <Flame
                              size={
                                16
                              }
                              fill="var(--habit-coral)"
                            />

                            <span>
                              {
                                streak
                              }
                              d
                            </span>
                          </div>
                        )}

                        {/* PAUSE */}
                        <button
                          onClick={() =>
                            handlePauseHabit(
                              habit
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all duration-200 hover:scale-110 hover:border-yellow-400 hover:text-yellow-400"
                        >
                          <Pause
                            size={
                              16
                            }
                          />
                        </button>

                        {/* DELETE */}
                        <button
                          onClick={() =>
                            handleDeleteHabit(
                              habit
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all duration-200 hover:scale-110 hover:border-red-500 hover:text-red-500"
                        >
                          <Trash2
                            size={
                              16
                            }
                          />
                        </button>

                        {/* CHECK */}
                        <button
                          onClick={() =>
                            toggleHabit(
                              today,
                              habit.id
                            )
                          }
                          className={cn(
                            "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--border-color)] bg-transparent text-transparent transition-all duration-200 hover:scale-110",
                            isChecked &&
                              "animate-pop text-white"
                          )}
                          style={
                            isChecked
                              ? {
                                  backgroundColor: `var(--habit-${
                                    habit.color ||
                                    "lavender"
                                  })`,
                                  borderColor: `var(--habit-${
                                    habit.color ||
                                    "lavender"
                                  })`,
                                }
                              : undefined
                          }
                        >
                          <Check
                            size={
                              18
                            }
                            strokeWidth={
                              3
                            }
                            className={
                              isChecked
                                ? "block"
                                : "hidden"
                            }
                          />
                        </button>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* PAUSED SECTION */}
          {pausedHabits.length >
            0 && (
            <div className="mt-4 flex flex-col gap-4">
              {/* HEADER */}
              <button
                onClick={() =>
                  setShowPaused(
                    !showPaused
                  )
                }
                className="glass-panel flex items-center justify-between px-5 py-4 transition-all hover:border-[var(--accent-primary)]"
              >
                <div className="flex items-center gap-3">
                  <Pause
                    size={18}
                    className="text-yellow-400"
                  />

                  <span className="font-semibold">
                    Paused Habits
                  </span>

                  <span className="rounded-full bg-[var(--bg-secondary)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                    {
                      pausedHabits.length
                    }
                  </span>
                </div>

                {showPaused ? (
                  <ChevronUp
                    size={18}
                  />
                ) : (
                  <ChevronDown
                    size={18}
                  />
                )}
              </button>

              {/* LIST */}
              {showPaused && (
                <div className="flex flex-col gap-3">
                  {pausedHabits.map(
                    (habit) => (
                      <div
                        key={
                          habit.id
                        }
                        className="glass-panel flex flex-wrap items-center justify-between gap-4 border border-yellow-400/20 bg-yellow-400/5 px-5 py-4"
                      >
                        {/* LEFT */}
                        <div className="flex items-center gap-4">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor: `var(--habit-${
                                habit.color ||
                                "lavender"
                              })`,
                            }}
                          />

                          <div className="flex flex-col">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {
                                habit.name
                              }
                            </span>

                            <span className="text-xs text-yellow-400">
                              Currently
                              paused
                            </span>
                          </div>
                        </div>

                        {/* ACTIONS */}
                        <div className="flex items-center gap-3">
                          {/* RESUME */}
                          <button
                            onClick={() =>
                              handleResumeHabit(
                                habit
                              )
                            }
                            className="flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-all hover:brightness-105"
                          >
                            <RotateCcw
                              size={
                                15
                              }
                            />
                            Resume
                          </button>

                          {/* DELETE */}
                          <button
                            onClick={() =>
                              handleDeleteHabit(
                                habit
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all duration-200 hover:border-red-500 hover:text-red-500"
                          >
                            <Trash2
                              size={
                                16
                              }
                            />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* SIDEBAR */}
        <aside className="flex flex-col gap-8">
          {/* PROGRESS */}
          <div className="glass-panel flex flex-col items-center justify-center gap-5 p-8 text-center">
            <h3 className="text-base font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              Daily Adherence
            </h3>

            <div className="relative">
              <svg className="h-40 w-40 -rotate-90">
                <circle
                  className="fill-none stroke-[var(--border-color)]"
                  cx="80"
                  cy="80"
                  r={radius}
                  strokeWidth={
                    strokeWidth
                  }
                />

                <circle
                  className="fill-none stroke-[var(--accent-primary)] [stroke-linecap:round] transition-[stroke-dasharray] duration-500"
                  cx="80"
                  cy="80"
                  r={radius}
                  strokeWidth={
                    strokeWidth
                  }
                  strokeDasharray={
                    circumference
                  }
                  strokeDashoffset={
                    strokeDashoffset
                  }
                  style={{
                    filter:
                      "drop-shadow(0px 0px 4px var(--accent-primary))",
                  }}
                />
              </svg>

              <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="text-[28px] font-bold text-[var(--text-primary)]">
                  {
                    completionPercentage
                  }
                  %
                </span>

                <span className="text-xs font-medium text-[var(--text-secondary)] uppercase">
                  Done
                </span>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {completionPercentage ===
              100
                ? "Incredible work! Perfect checklist today. ✨"
                : completionPercentage >=
                  50
                ? "Over halfway done! Keep the momentum going."
                : totalHabitsCount >
                  0
                ? "One step at a time. Complete your next habit!"
                : "Add some habits to start tracking."}
            </p>
          </div>

          {/* QUOTE */}
          <div className="glass-panel flex flex-col gap-3 bg-gradient-to-br from-[var(--bg-card)] to-[var(--accent-secondary)] p-6">
            <div className="text-xl">
              💡
            </div>

            <p className="title-display text-lg leading-relaxed text-[var(--text-primary)] italic">
              &ldquo;
              {quote.text}
              &rdquo;
            </p>

            <span className="text-right text-[13px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              — Koshika Jyothi
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}