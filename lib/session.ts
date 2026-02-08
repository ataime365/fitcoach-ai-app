/**
 * Session Management Utilities
 * Handles generation and persistence of session IDs for conversation continuity
 */

const SESSION_KEY = 'fitness_coach_session_id';

/**
 * Generate a UUID v4
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Get existing session ID or create a new one
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') {
    return generateUUID(); // Server-side fallback
  }

  let sessionId = localStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = generateUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
}

/**
 * Clear current session (starts fresh conversation)
 */
export function clearSession(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

/**
 * Reset session with a new ID
 */
export function resetSession(): string {
  clearSession();
  return getSessionId();
}
