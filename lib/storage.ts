/**
 * Workout History Storage Utilities
 * Manages saving and retrieving workout plans in localStorage
 */

const HISTORY_KEY = 'fitness_coach_workout_history';

export interface SavedWorkout {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  sessionId: string;
}

/**
 * Get all saved workouts
 */
export function getSavedWorkouts(): SavedWorkout[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading workout history:', error);
    return [];
  }
}

/**
 * Save a workout to history
 */
export function saveWorkout(workout: Omit<SavedWorkout, 'id' | 'timestamp'>): SavedWorkout {
  const newWorkout: SavedWorkout = {
    ...workout,
    id: generateWorkoutId(),
    timestamp: new Date().toISOString(),
  };

  const workouts = getSavedWorkouts();
  workouts.unshift(newWorkout); // Add to beginning

  // Keep only last 50 workouts
  const trimmedWorkouts = workouts.slice(0, 50);

  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedWorkouts));
  return newWorkout;
}

/**
 * Delete a saved workout
 */
export function deleteWorkout(id: string): void {
  const workouts = getSavedWorkouts().filter((w) => w.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(workouts));
}

/**
 * Clear all saved workouts
 */
export function clearAllWorkouts(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(HISTORY_KEY);
  }
}

/**
 * Export workouts as JSON
 */
export function exportWorkoutsJSON(): string {
  const workouts = getSavedWorkouts();
  return JSON.stringify(workouts, null, 2);
}

/**
 * Export workouts as plain text
 */
export function exportWorkoutsText(): string {
  const workouts = getSavedWorkouts();
  return workouts
    .map(
      (w) =>
        `${w.title}\n${'='.repeat(w.title.length)}\nDate: ${new Date(w.timestamp).toLocaleString()}\n\n${w.content}\n\n${'─'.repeat(80)}\n`
    )
    .join('\n');
}

/**
 * Generate unique workout ID
 */
function generateWorkoutId(): string {
  return `workout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
