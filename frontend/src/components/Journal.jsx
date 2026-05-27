import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
} from "react";

import {
  Search,
  Calendar,
  Trash2,
  CheckCircle2,
  Lock,
} from "lucide-react";

import { getLocalDateString } from "../utils/date";
import { useVaultStore } from "../stores/vaultStore";
import { cn } from "../utils/cn";

const MOODS = [
  { emoji: "🌟", label: "Energetic" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🍃", label: "Productive" },
  { emoji: "🥱", label: "Tired" },
  { emoji: "🌧️", label: "Low" },
];

const mainContentClass =
  "mx-auto flex h-full w-full max-w-[1400px] flex-1 flex-col gap-6 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-10";

const inputClass =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 focus:border-[var(--accent-primary)]";

export default function Journal() {
  const notes = useVaultStore(
    (s) => s.notes
  );

  const saveNote = useVaultStore(
    (s) => s.saveNote
  );

  const deleteNote = useVaultStore(
    (s) => s.deleteNote
  );

  const today =
    getLocalDateString();

  const [selectedDate, setSelectedDate] =
    useState(today);

  const [content, setContent] =
    useState("");

  const [selectedMood, setSelectedMood] =
    useState("");

  const [searchQuery, setSearchQuery] =
    useState("");

  const saveTimeoutRef = useRef(null);

  // SAFE LOCAL DATE PARSER
  const parseLocalDate = (
    dateStr
  ) => {
    const [year, month, day] =
      dateStr.split("-").map(Number);

    return new Date(
      year,
      month - 1,
      day
    );
  };

  // READ ONLY FOR OLD DATES
  const isReadonly =
    selectedDate !== today;

  // LOAD ENTRY
  useEffect(() => {
    const note = notes[selectedDate];

    if (note) {
      setContent(note.content || "");
      setSelectedMood(
        note.mood || ""
      );
    } else {
      setContent("");
      setSelectedMood("");
    }
  }, [selectedDate, notes]);

  // DEBOUNCED AUTOSAVE
  useEffect(() => {
    if (isReadonly) return;

    if (saveTimeoutRef.current) {
      clearTimeout(
        saveTimeoutRef.current
      );
    }

    saveTimeoutRef.current =
      setTimeout(() => {
        // DELETE EMPTY ENTRIES
        if (
          content.trim() === "" &&
          selectedMood === ""
        ) {
          deleteNote(selectedDate);
          return;
        }

        saveNote(
          selectedDate,
          content,
          selectedMood
        );
      }, 500);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(
          saveTimeoutRef.current
        );
      }
    };
  }, [
    content,
    selectedMood,
    selectedDate,
    isReadonly,
    saveNote,
    deleteNote,
  ]);

  // MOOD
  const handleMoodSelect = (
    moodEmoji
  ) => {
    if (isReadonly) return;

    setSelectedMood((prev) =>
      prev === moodEmoji
        ? ""
        : moodEmoji
    );
  };

  // DELETE
  const handleDelete = () => {
    if (isReadonly) return;

    if (
      window.confirm(
        "Delete this diary entry?"
      )
    ) {
      deleteNote(selectedDate);

      setContent("");
      setSelectedMood("");
    }
  };

  // TIMELINE
  const timelineEntries = useMemo(() => {
    return Object.entries(notes)
      .map(([date, data]) => ({
        date,
        ...data,
      }))
      .filter((entry) => {
        const safeContent =
          entry.content || "";

        const matchesSearch =
          safeContent
            .toLowerCase()
            .includes(
              searchQuery.toLowerCase()
            );

        return (
          safeContent.trim() !==
            "" && matchesSearch
        );
      })
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      );
  }, [notes, searchQuery]);

  // COUNTS
  const charCount = content.length;

  const wordCount =
    content.trim() === ""
      ? 0
      : content.trim().split(/\s+/)
          .length;

  // DATE LABEL
  const formatDateLabel = (
    dateStr
  ) => {
    return parseLocalDate(
      dateStr
    ).toLocaleDateString(
      "en-US",
      {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  return (
    <div
      className={cn(
        mainContentClass,
        "animate-slide"
      )}
    >
      {/* HEADER */}
      <header>
        <h1 className="title-display mb-2 text-3xl sm:text-4xl">
          Diary & Notes
        </h1>

        <p className="text-sm text-[var(--text-secondary)]">
          Your personal journal.
          Past entries become
          read-only automatically.
        </p>
      </header>

      {/* MAIN GRID */}
      <div className="grid min-h-[600px] grid-cols-[320px_1fr] gap-6 max-[900px]:grid-cols-1">
        {/* SIDEBAR */}
        <aside className="flex min-h-0 flex-col gap-4">
          {/* SEARCH */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search diary entries..."
              className={cn(
                inputClass,
                "pr-10"
              )}
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />

            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)]"
            />
          </div>

          {/* TIMELINE */}
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2">
            {timelineEntries.length ===
            0 ? (
              <div className="px-2 py-8 text-center text-sm text-[var(--text-secondary)]">
                {searchQuery
                  ? "No matching entries found."
                  : "No diary entries yet."}
              </div>
            ) : (
              timelineEntries.map(
                (entry) => (
                  <div
                    key={entry.date}
                    onClick={() =>
                      setSelectedDate(
                        entry.date
                      )
                    }
                    className={cn(
                      "glass-panel flex cursor-pointer flex-col gap-2 p-4 transition-all duration-200 hover:translate-x-1 hover:border-[var(--accent-primary)]",
                      selectedDate ===
                        entry.date &&
                        "border-[var(--accent-primary)] bg-[var(--accent-secondary)]"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {formatDateLabel(
                          entry.date
                        )}
                      </span>

                      {entry.mood && (
                        <span className="text-lg">
                          {
                            entry.mood
                          }
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {
                        entry.content
                      }
                    </p>
                  </div>
                )
              )
            )}
          </div>
        </aside>

        {/* MAIN JOURNAL */}
        <main className="glass-panel flex min-h-[500px] flex-col overflow-hidden">
          {/* TOP BAR */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)] px-6 py-5 sm:px-8">
            {/* LEFT */}
            <div className="flex flex-wrap items-center gap-3">
              {/* DATE */}
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  max={today}
                  onChange={(e) =>
                    setSelectedDate(
                      e.target.value
                    )
                  }
                  className={cn(
                    inputClass,
                    "w-[170px] py-2 pl-10"
                  )}
                />

                <Calendar
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-secondary)]"
                />
              </div>

              {/* DATE LABEL */}
              <span className="title-display text-xl italic sm:text-2xl">
                {formatDateLabel(
                  selectedDate
                )}
              </span>

              {/* LOCK + RETURN */}
              {isReadonly && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                    <Lock size={12} />
                    Read Only
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDate(
                        today
                      )
                    }
                    className="rounded-full bg-[var(--accent-primary)] px-3 py-1 text-xs font-semibold text-white transition-all hover:opacity-90"
                  >
                    Back to Today
                  </button>
                </div>
              )}
            </div>

            {/* MOODS */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Mood
              </span>

              <div className="flex gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.emoji}
                    disabled={
                      isReadonly
                    }
                    onClick={() =>
                      handleMoodSelect(
                        m.emoji
                      )
                    }
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-lg transition-all duration-200",
                      !isReadonly &&
                        "cursor-pointer hover:scale-110 hover:border-[var(--accent-primary)]",
                      selectedMood ===
                        m.emoji &&
                        "border-[var(--accent-primary)] bg-[var(--accent-secondary)] shadow-[var(--shadow-glow)]",
                      isReadonly &&
                        "cursor-not-allowed opacity-60"
                    )}
                    title={m.label}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* TEXTAREA */}
          <textarea
            disabled={isReadonly}
            value={content}
            onChange={(e) =>
              setContent(
                e.target.value
              )
            }
            placeholder={
              isReadonly
                ? "Past entries cannot be edited."
                : "Write your thoughts, reflections, goals, or experiences for today..."
            }
            className={cn(
              "flex-1 resize-none bg-transparent px-6 py-6 text-base leading-[1.9] text-[var(--text-primary)] outline-none sm:px-8",
              isReadonly &&
                "cursor-not-allowed opacity-80"
            )}
          />

          {/* FOOTER */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-color)] px-6 py-4 text-xs font-medium text-[var(--text-secondary)] sm:px-8">
            {/* STATUS */}
            <div className="flex items-center gap-2">
              <CheckCircle2
                size={14}
                className="text-[var(--habit-mint)]"
              />

              <span>
                {isReadonly
                  ? "Locked entry"
                  : "Autosaved"}
              </span>
            </div>

            {/* STATS */}
            <div className="flex items-center gap-4">
              <span>
                {charCount} chars
              </span>

              <span>
                {wordCount} words
              </span>

              {!isReadonly &&
                content.trim() !==
                  "" && (
                  <button
                    onClick={
                      handleDelete
                    }
                    className="flex items-center gap-1 font-semibold text-[var(--habit-coral)] transition-all hover:opacity-80"
                  >
                    <Trash2
                      size={14}
                    />
                    Delete
                  </button>
                )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}