/**
 * Gamification System
 * Handles levels, badges, and progress tracking
 */

const PROGRESS_KEY = 'fitness_coach_progress';

// Fitness-themed level system
export const LEVELS = [
  { id: 1, name: 'Beginner', messagesRequired: 0, color: '#10b981', icon: '🌱' },
  { id: 2, name: 'Novice', messagesRequired: 5, color: '#3b82f6', icon: '💪' },
  { id: 3, name: 'Intermediate', messagesRequired: 15, color: '#8b5cf6', icon: '🏃' },
  { id: 4, name: 'Advanced', messagesRequired: 30, color: '#f59e0b', icon: '🔥' },
  { id: 5, name: 'Expert', messagesRequired: 50, color: '#ef4444', icon: '⚡' },
  { id: 6, name: 'Pro', messagesRequired: 75, color: '#ec4899', icon: '🏆' },
] as const;

// Achievement badges
export const ACHIEVEMENTS = [
  { id: 'first_chat', name: 'First Steps', description: 'Sent your first message', icon: '👋', requirement: 1 },
  { id: 'early_bird', name: 'Early Bird', description: 'Sent 5 messages', icon: '🐦', requirement: 5 },
  { id: 'committed', name: 'Committed', description: 'Sent 10 messages', icon: '💯', requirement: 10 },
  { id: 'dedicated', name: 'Dedicated', description: 'Sent 25 messages', icon: '🎯', requirement: 25 },
  { id: 'unstoppable', name: 'Unstoppable', description: 'Sent 50 messages', icon: '🚀', requirement: 50 },
  { id: 'legend', name: 'Fitness Legend', description: 'Sent 100 messages', icon: '👑', requirement: 100 },
  { id: 'workout_saver', name: 'Workout Saver', description: 'Saved your first workout', icon: '💾', requirement: 1, type: 'workouts' },
] as const;

export interface UserProgress {
  totalMessages: number;
  workoutsSaved: number;
  currentLevel: number;
  unlockedAchievements: string[];
  lastVisit: string;
}

/**
 * Get user progress from localStorage
 */
export function getUserProgress(): UserProgress {
  if (typeof window === 'undefined') {
    return getDefaultProgress();
  }

  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    if (!stored) return getDefaultProgress();

    const progress = JSON.parse(stored);
    return {
      ...getDefaultProgress(),
      ...progress,
      lastVisit: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error reading progress:', error);
    return getDefaultProgress();
  }
}

/**
 * Save user progress to localStorage
 */
export function saveUserProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving progress:', error);
  }
}

/**
 * Increment message count and check for level-ups/achievements
 */
export function incrementMessageCount(): {
  progress: UserProgress;
  leveledUp: boolean;
  newLevel?: typeof LEVELS[number];
  newAchievements: typeof ACHIEVEMENTS[number][];
} {
  const progress = getUserProgress();
  progress.totalMessages += 1;
  progress.lastVisit = new Date().toISOString();

  // Check for level up
  const currentLevel = getCurrentLevel(progress.totalMessages);
  const previousLevel = progress.currentLevel;
  const leveledUp = currentLevel.id > previousLevel;

  if (leveledUp) {
    progress.currentLevel = currentLevel.id;
  }

  // Check for new achievements
  const newAchievements = checkNewAchievements(progress);

  // Add new achievements to unlocked list
  newAchievements.forEach(achievement => {
    if (!progress.unlockedAchievements.includes(achievement.id)) {
      progress.unlockedAchievements.push(achievement.id);
    }
  });

  saveUserProgress(progress);

  return {
    progress,
    leveledUp,
    newLevel: leveledUp ? currentLevel : undefined,
    newAchievements,
  };
}

/**
 * Increment workout saved count
 */
export function incrementWorkoutsSaved(): {
  progress: UserProgress;
  newAchievements: typeof ACHIEVEMENTS[number][];
} {
  const progress = getUserProgress();
  progress.workoutsSaved += 1;
  progress.lastVisit = new Date().toISOString();

  const newAchievements = checkNewAchievements(progress);

  newAchievements.forEach(achievement => {
    if (!progress.unlockedAchievements.includes(achievement.id)) {
      progress.unlockedAchievements.push(achievement.id);
    }
  });

  saveUserProgress(progress);

  return {
    progress,
    newAchievements,
  };
}

/**
 * Get current level based on message count
 */
export function getCurrentLevel(messageCount: number): typeof LEVELS[number] {
  // Find highest level user has reached
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (messageCount >= LEVELS[i].messagesRequired) {
      return LEVELS[i];
    }
  }
  return LEVELS[0];
}

/**
 * Get next level info
 */
export function getNextLevel(currentLevel: number): typeof LEVELS[number] | null {
  const levelIndex = LEVELS.findIndex(l => l.id === currentLevel);
  if (levelIndex === -1 || levelIndex === LEVELS.length - 1) {
    return null; // Max level reached
  }
  return LEVELS[levelIndex + 1];
}

/**
 * Calculate progress to next level (0-100)
 */
export function getProgressToNextLevel(messageCount: number): number {
  const currentLevel = getCurrentLevel(messageCount);
  const nextLevel = getNextLevel(currentLevel.id);

  if (!nextLevel) {
    return 100; // Max level reached
  }

  const messagesInCurrentLevel = messageCount - currentLevel.messagesRequired;
  const messagesNeededForNextLevel = nextLevel.messagesRequired - currentLevel.messagesRequired;

  return Math.round((messagesInCurrentLevel / messagesNeededForNextLevel) * 100);
}

/**
 * Check for newly unlocked achievements
 */
function checkNewAchievements(progress: UserProgress): typeof ACHIEVEMENTS[number][] {
  const newAchievements: typeof ACHIEVEMENTS[number][] = [];

  ACHIEVEMENTS.forEach(achievement => {
    // Skip if already unlocked
    if (progress.unlockedAchievements.includes(achievement.id)) {
      return;
    }

    // Check message-based achievements (achievements without 'type' property)
    if (!('type' in achievement)) {
      if (progress.totalMessages >= achievement.requirement) {
        newAchievements.push(achievement);
      }
    }

    // Check workout-based achievements
    if ('type' in achievement && achievement.type === 'workouts') {
      if (progress.workoutsSaved >= achievement.requirement) {
        newAchievements.push(achievement);
      }
    }
  });

  return newAchievements;
}

/**
 * Get default progress for new users
 */
function getDefaultProgress(): UserProgress {
  return {
    totalMessages: 0,
    workoutsSaved: 0,
    currentLevel: 1,
    unlockedAchievements: [],
    lastVisit: new Date().toISOString(),
  };
}

/**
 * Reset all progress (for testing or user request)
 */
export function resetProgress(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(PROGRESS_KEY);
  }
}
