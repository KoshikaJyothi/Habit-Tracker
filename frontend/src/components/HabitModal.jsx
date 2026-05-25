import React, { useState, useEffect } from "react";
import { X, Trash2 } from "lucide-react";
import { cn } from "../utils/cn";

const COLORS = ["lavender", "coral", "mint", "daffodil", "sky", "rose"];

const inputClass =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3.5 text-[15px] text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--accent-primary)] focus:shadow-[0_0_0_3px_var(--accent-secondary)]";

export default function HabitModal({ habit = null, onClose, onSave, onDelete }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("lavender");

  useEffect(() => {
    if (habit) {
      setName(habit.name || "");
      setDescription(habit.description || "");
      setColor(habit.color || "lavender");
    } else {
      setName("");
      setDescription("");
      setColor("lavender");
    }
  }, [habit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: habit ? habit.id : Date.now().toString(),
      name: name.trim(),
      description: description.trim(),
      color,
      isArchived: habit ? habit.isArchived : false,
      createdAt: habit ? habit.createdAt : new Date().toISOString()
    });
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete the habit "${name}"? This will also remove its entire tracking history.`)) {
      onDelete(habit.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[var(--overlay-bg)] p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-pop flex w-full max-w-[500px] flex-col gap-6 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="title-display text-2xl">
            {habit ? "Edit Habit Details" : "Create New Habit"}
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer border-none bg-transparent text-[var(--text-secondary)]"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 text-left">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]" htmlFor="habit-name-input">
              Habit Name *
            </label>
            <input
              id="habit-name-input"
              type="text"
              className={inputClass}
              placeholder="e.g. Morning Yoga, Read 15 mins"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-2 text-left">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]" htmlFor="habit-desc-input">
              Description (Optional)
            </label>
            <input
              id="habit-desc-input"
              type="text"
              className={inputClass}
              placeholder="e.g. Set a timer, sit on the mat"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2 text-left">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Aesthetic Highlight Color
            </label>
            <div className="grid grid-cols-6 gap-3">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-9 cursor-pointer rounded-full border-[3px] border-transparent transition-transform duration-200 hover:scale-[1.12]",
                    color === c && "border-[var(--text-primary)]"
                  )}
                  style={{
                    backgroundColor: `var(--habit-${c})`,
                    boxShadow: color === c ? `0 0 12px var(--habit-${c})` : "none"
                  }}
                  title={c}
                  aria-label={`Color option ${c}`}
                />
              ))}
            </div>
          </div>

          <div className="mt-3 flex gap-3">
            {habit && (
              <button
                type="button"
                className="flex w-auto cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[rgba(251,113,133,0.2)] bg-transparent px-5 py-3.5 text-[var(--habit-coral)] transition-all duration-200 hover:bg-[var(--bg-secondary)]"
                onClick={handleDelete}
                title="Delete habit"
                aria-label="Delete habit"
              >
                <Trash2 size={18} />
              </button>
            )}

            <button
              type="submit"
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-none bg-[var(--accent-primary)] px-4 py-3.5 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[var(--shadow-glow)]"
            >
              {habit ? "Save Changes" : "Create Habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
