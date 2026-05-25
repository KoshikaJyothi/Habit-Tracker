export const QUOTES = [
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
  { text: "Atomic habits yield monumental results. Small adjustments, consistent execution.", author: "James Clear" },
  { text: "The secret of your future is hidden in your daily routine.", author: "Mike Murdock" },
  { text: "It is easier to prevent bad habits than to break them.", author: "Benjamin Franklin" },
  { text: "Your habits will determine your future. Choose growth every single day.", author: "Unknown" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { text: "Great things are done by a series of small things brought together.", author: "Vincent Van Gogh" },
  { text: "Drop by drop is the water pot filled. Track your drop today.", author: "Buddha" },
  { text: "All big things come from small beginnings. The seed of every habit is a single, tiny decision.", author: "James Clear" },
  { text: "Consistency is the compound interest of self-improvement.", author: "Unknown" },
  { text: "Be not afraid of going slowly, be afraid only of standing still.", author: "Chinese Proverb" },
  { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "A year from now you may wish you had started today.", author: "Karen Lamb" }
];

export function getQuoteForDate(dateString) {
  // Simple hash function based on date string to rotate quotes predictably
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = dateString.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % QUOTES.length;
  return QUOTES[index];
}
