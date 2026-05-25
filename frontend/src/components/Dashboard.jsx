import React from "react";
import { Plus, Check, Flame, Calendar } from "lucide-react";
import { getQuoteForDate } from "../utils/quotes";
import { cn } from "../utils/cn";

const mainContentClass =
  "mx-auto flex h-screen w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-10 transition-[padding] duration-300 max-lg:mt-[60px] max-lg:h-[calc(100vh-60px)] max-lg:p-6";

export default function Dashboard({
  habits = [],
  completions = {},
  onToggleHabit,
  onOpenAddHabit,
  userName = "Friend"
}) {
  const today = new Date().toISOString().split("T")[0];
  const dateFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 17) return "Good afternoon";
    return "Good evening";
  };

  const activeHabits = habits.filter(h => !h.isArchived);

  const completedTodayCount = activeHabits.reduce((acc, habit) => {
    const isCompleted = completions[today] && completions[today][habit.id];
    return acc + (isCompleted ? 1 : 0);
  }, 0);

  const totalHabitsCount = activeHabits.length;
  const completionPercentage = totalHabitsCount > 0
    ? Math.round((completedTodayCount / totalHabitsCount) * 100)
    : 0;

  const radius = 70;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  const quote = getQuoteForDate(today);

  const getHabitStreak = (habitId) => {
    let streak = 0;
    let checkDate = new Date();

    for (let i = 0; i < 365; i++) {
      const dateString = checkDate.toISOString().split("T")[0];
      if (completions[dateString] && completions[dateString][habitId]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (i === 0) {
          checkDate.setDate(checkDate.getDate() - 1);
          const yesterdayStr = checkDate.toISOString().split("T")[0];
          if (completions[yesterdayStr] && completions[yesterdayStr][habitId]) {
            continue;
          }
        }
        break;
      }
    }
    return streak;
  };

  const btnPrimary =
    "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-none bg-[var(--accent-primary)] px-5 py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[var(--shadow-glow)]";

  return (
    <div className={cn(mainContentClass, "animate-slide")}>
      <header className="flex items-center justify-between">
        <div>
          <h1 className="title-display mb-1.5 text-[36px]">
            {getGreeting()}, {userName}
          </h1>
          <p className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
            <Calendar size={16} /> {dateFormatted}
          </p>
        </div>
        <button className={cn(btnPrimary, "w-auto")} onClick={onOpenAddHabit}>
          <Plus size={18} /> Add New Habit
        </button>
      </header>

      <div className="grid grid-cols-[2fr_1fr] gap-8 max-[900px]:grid-cols-1">
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl">Today&apos;s Checklist</h2>
            <span className="text-[13px] font-medium text-[var(--text-secondary)]">
              {completedTodayCount} of {totalHabitsCount} completed
            </span>
          </div>

          {activeHabits.length === 0 ? (
            <div className="glass-panel flex flex-col items-center gap-4 p-12 text-center">
              <p className="text-[var(--text-secondary)]">No habits created yet. Start your journey by setting up a new habit!</p>
              <button className={cn(btnPrimary, "w-auto")} onClick={onOpenAddHabit}>
                Create Your First Habit
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {activeHabits.map((habit) => {
                const isChecked = completions[today] && completions[today][habit.id];
                const streak = getHabitStreak(habit.id);

                return (
                  <div
                    key={habit.id}
                    className="glass-panel glass-panel-hover flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-6 py-[18px] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: `var(--habit-${habit.color || "lavender"})` }}
                      />
                      <div className="flex flex-col">
                        <span className="text-base font-semibold text-[var(--text-primary)]">{habit.name}</span>
                        {habit.description && (
                          <span className="mt-0.5 text-xs text-[var(--text-secondary)]">{habit.description}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      {streak > 0 && (
                        <div className="flex items-center gap-1 text-sm font-semibold text-[var(--habit-coral)]" title="Current streak">
                          <Flame size={16} fill="var(--habit-coral)" />
                          <span>{streak}d</span>
                        </div>
                      )}
                      <button
                        onClick={() => onToggleHabit(today, habit.id)}
                        className={cn(
                          "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--border-color)] bg-transparent text-transparent transition-all duration-200 hover:scale-110",
                          isChecked && "animate-pop text-white"
                        )}
                        style={
                          isChecked
                            ? {
                                backgroundColor: `var(--habit-${habit.color || "lavender"})`,
                                borderColor: `var(--habit-${habit.color || "lavender"})`,
                              }
                            : undefined
                        }
                        aria-label={`Toggle completion of ${habit.name}`}
                      >
                        <Check size={18} strokeWidth={3} className={isChecked ? "block" : "hidden"} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-8">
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
                  strokeWidth={strokeWidth}
                />
                <circle
                  className="fill-none stroke-[var(--accent-primary)] [stroke-linecap:round] transition-[stroke-dasharray] duration-500"
                  cx="80"
                  cy="80"
                  r={radius}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ filter: "drop-shadow(0px 0px 4px var(--accent-primary))" }}
                />
              </svg>
              <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="text-[28px] font-bold text-[var(--text-primary)]">{completionPercentage}%</span>
                <span className="text-xs font-medium text-[var(--text-secondary)] uppercase">Done</span>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {completionPercentage === 100
                ? "Incredible work! Perfect checklist today. ✨"
                : completionPercentage >= 50
                ? "Over halfway done! Keep the momentum going."
                : totalHabitsCount > 0
                ? "One step at a time. Complete your next habit!"
                : "Add some habits to start tracking."}
            </p>
          </div>

          <div className="glass-panel flex flex-col gap-3 bg-gradient-to-br from-[var(--bg-card)] to-[var(--accent-secondary)] p-6">
            <div className="text-xl">💡</div>
            <p className="title-display text-lg leading-relaxed text-[var(--text-primary)] italic">
              &ldquo;{quote.text}&rdquo;
            </p>
            <span className="text-right text-[13px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              — {quote.author}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
