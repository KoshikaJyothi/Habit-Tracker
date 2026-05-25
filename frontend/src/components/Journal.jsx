import React, { useState, useEffect } from "react";
import { Search, Calendar, Trash2, CheckCircle2 } from "lucide-react";
import { cn } from "../utils/cn";

const MOODS = [
  { emoji: "🌟", label: "Energetic" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🍃", label: "Productive" },
  { emoji: "🥱", label: "Tired" },
  { emoji: "🌧️", label: "Low" }
];

const mainContentClass =
  "mx-auto flex h-screen w-full max-w-[1400px] flex-1 flex-col gap-8 overflow-y-auto p-10 transition-[padding] duration-300 max-lg:mt-[60px] max-lg:h-[calc(100vh-60px)] max-lg:p-6";

const inputClass =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-[border-color] duration-200 focus:border-[var(--accent-primary)]";

export default function Journal({ notes = {}, onSaveNote, onDeleteNote }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const note = notes[selectedDate];
    if (note) {
      setContent(note.content || "");
      setSelectedMood(note.mood || "");
    } else {
      setContent("");
      setSelectedMood("");
    }
  }, [selectedDate, notes]);

  const handleContentChange = (e) => {
    const text = e.target.value;
    setContent(text);
    onSaveNote(selectedDate, text, selectedMood);
  };

  const handleMoodSelect = (moodEmoji) => {
    const newMood = selectedMood === moodEmoji ? "" : moodEmoji;
    setSelectedMood(newMood);
    onSaveNote(selectedDate, content, newMood);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this diary entry?")) {
      onDeleteNote(selectedDate);
      setContent("");
      setSelectedMood("");
    }
  };

  const getTimelineEntries = () => {
    return Object.entries(notes)
      .map(([date, data]) => ({ date, ...data }))
      .filter((entry) => {
        const matchesSearch = entry.content.toLowerCase().includes(searchQuery.toLowerCase());
        return entry.content.trim() !== "" && matchesSearch;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  };

  const charCount = content.length;
  const wordCount = content.trim() === "" ? 0 : content.trim().split(/\s+/).length;

  const formatDateLabel = (dateStr) => {
    const options = { weekday: "short", year: "numeric", month: "short", day: "numeric" };
    return new Date(dateStr).toLocaleDateString("en-US", options);
  };

  const timelineEntries = getTimelineEntries();

  return (
    <div className={cn(mainContentClass, "animate-slide gap-6")}>
      <header>
        <h1 className="title-display mb-1.5 text-[36px]">Diary & Notes</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          A secure, private journal for your thoughts. Everything is encrypted locally before saving.
        </p>
      </header>

      <div className="grid min-h-[500px] grid-cols-[320px_1fr] gap-8 max-[850px]:grid-cols-1 max-[850px]:h-auto">
        <aside className="flex h-full flex-col gap-4 max-[850px]:h-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Search past logs..."
              className={cn(inputClass, "pr-10")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search diary logs"
            />
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)]"
            />
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto pr-2">
            {timelineEntries.length === 0 ? (
              <div className="px-2.5 py-5 text-center text-[13px] text-[var(--text-secondary)]">
                {searchQuery ? "No matching entries found." : "No diary entries logged yet."}
              </div>
            ) : (
              timelineEntries.map((entry) => (
                <div
                  key={entry.date}
                  onClick={() => setSelectedDate(entry.date)}
                  className={cn(
                    "glass-panel flex cursor-pointer flex-col gap-2 p-4 transition-all duration-200 hover:translate-x-1 hover:border-[var(--accent-primary)]",
                    selectedDate === entry.date && "border-[var(--accent-primary)] bg-[var(--accent-secondary)]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {formatDateLabel(entry.date)}
                    </span>
                    {entry.mood && <span className="text-base">{entry.mood}</span>}
                  </div>
                  <p className="line-clamp-2 text-[13px] leading-snug text-[var(--text-secondary)]">
                    {entry.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>

        <main className="glass-panel flex h-full flex-col max-[850px]:min-h-[400px]">
          <div className="flex flex-wrap items-center justify-between gap-4 px-10 pt-8 max-sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex items-center">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className={cn(inputClass, "w-40 py-2 pl-9 text-sm")}
                  aria-label="Selected date for entry"
                />
                <Calendar
                  size={16}
                  className="pointer-events-none absolute left-3 text-[var(--text-secondary)]"
                />
              </div>
              <span className="title-display text-2xl text-[var(--text-primary)] italic">
                {formatDateLabel(selectedDate)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
                Mood
              </span>
              <div className="flex gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m.emoji}
                    onClick={() => handleMoodSelect(m.emoji)}
                    className={cn(
                      "flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xl transition-all duration-200 hover:scale-[1.12] hover:border-[var(--accent-primary)]",
                      selectedMood === m.emoji &&
                        "scale-[1.08] border-[var(--accent-primary)] bg-[var(--accent-secondary)] shadow-[var(--shadow-glow)]"
                    )}
                    title={m.label}
                    aria-label={`Mood ${m.label}`}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <textarea
            placeholder="Dear Diary, write down your thoughts, reflections, or goals for today..."
            className="min-h-[250px] flex-1 resize-none border-0 border-t border-dashed border-[var(--border-color)] bg-transparent px-10 pt-5 pb-4 text-base leading-[1.8] text-[var(--text-primary)] outline-none max-sm:px-5"
            value={content}
            onChange={handleContentChange}
            aria-label="Diary input field"
          />

          <div className="flex justify-between px-10 pb-8 text-xs font-medium text-[var(--text-secondary)] max-sm:px-5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-[var(--habit-mint)]" />
              <span>Saved and Encrypted</span>
            </div>

            <div className="flex gap-4">
              <span>{charCount} characters</span>
              <span>{wordCount} words</span>
              {content.trim() !== "" && (
                <button
                  onClick={handleDelete}
                  className="flex cursor-pointer items-center gap-1 border-none bg-transparent font-semibold text-[var(--habit-coral)]"
                  title="Delete Entry"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
