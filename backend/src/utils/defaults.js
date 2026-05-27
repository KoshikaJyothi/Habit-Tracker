import { getLocalDateString } from "./date.js";

export function getDefaultVault(displayName = "Achiever") {
  const today = new Date();
  const formatDate = (offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    return getLocalDateString(d);
  };

  return {
    habits: [
      { id: "water", name: "Drink Water (8 glasses)", description: "Daily hydration target of 2.5 Liters", color: "sky", isArchived: false, createdAt: formatDate(0) },
      { id: "read", name: "Read 10 Pages", description: "Improvement books & daily learning", color: "lavender", isArchived: false, createdAt: formatDate(0) },
      { id: "workout", name: "Morning Yoga / Workout", description: "30 mins core strength or stretching", color: "coral", isArchived: false, createdAt: formatDate(0) },
      { id: "meditate", name: "Mindful Meditation", description: "10 mins breathing & quiet sitting", color: "rose", isArchived: false, createdAt: formatDate(0) },
      { id: "journal", name: "Log Reflections & Diary", description: "Daily mood tracking & journal notes", color: "daffodil", isArchived: false, createdAt: formatDate(0) },
    ],
    completions: {},
    notes: {},
    settings: {
      theme: "pastel",
      userName: displayName,
    },
  };
}
