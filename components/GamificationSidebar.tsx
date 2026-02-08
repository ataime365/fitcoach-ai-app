'use client';

import { useEffect, useState } from 'react';
import { getUserProgress, LEVELS, ACHIEVEMENTS, getProgressToNextLevel, getNextLevel, getCurrentLevel } from '@/lib/gamification';
import type { UserProgress } from '@/lib/gamification';

export default function GamificationSidebar() {
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useEffect(() => {
    setProgress(getUserProgress());

    // Listen for progress updates
    const handleStorageChange = () => {
      setProgress(getUserProgress());
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('progress-updated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('progress-updated', handleStorageChange);
    };
  }, []);

  if (!progress) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-2xl"></div>
          <div className="h-48 bg-gray-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const currentLevel = getCurrentLevel(progress.totalMessages);
  const nextLevel = getNextLevel(currentLevel.id);
  const progressPercent = getProgressToNextLevel(progress.totalMessages);
  const unlockedAchievements = ACHIEVEMENTS.filter(a => progress.unlockedAchievements.includes(a.id));

  return (
    <div className="w-80 bg-gradient-to-b from-green-50 to-white border-l border-green-200 p-6 overflow-y-auto">
      {/* Level Card */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-green-200 mb-6">
        <div className="text-center mb-4">
          <div className="text-6xl mb-3">{currentLevel.icon}</div>
          <h2 className="text-2xl font-bold" style={{ color: currentLevel.color }}>
            {currentLevel.name}
          </h2>
          <p className="text-gray-600 text-sm mt-1">Level {currentLevel.id} of {LEVELS.length}</p>
        </div>

        {/* Progress Bar */}
        {nextLevel && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Progress to {nextLevel.name}</span>
              <span className="font-semibold text-green-600">{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              {nextLevel.messagesRequired - progress.totalMessages} messages to next level
            </p>
          </div>
        )}

        {!nextLevel && (
          <div className="mt-4 bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl p-4 text-center">
            <p className="font-bold text-purple-700">🎉 Max Level Reached!</p>
            <p className="text-sm text-purple-600 mt-1">You're a true fitness legend!</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-xl p-4 shadow border-2 border-blue-100 text-center">
          <div className="text-3xl font-bold text-blue-600">{progress.totalMessages}</div>
          <div className="text-xs text-gray-600 mt-1">Messages</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow border-2 border-orange-100 text-center">
          <div className="text-3xl font-bold text-orange-600">{progress.workoutsSaved}</div>
          <div className="text-xs text-gray-600 mt-1">Workouts Saved</div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-2xl p-5 shadow-lg border-2 border-yellow-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">🏆 Achievements</h3>
          <span className="text-sm text-gray-500">
            {unlockedAchievements.length}/{ACHIEVEMENTS.length}
          </span>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {ACHIEVEMENTS.map(achievement => {
            const isUnlocked = progress.unlockedAchievements.includes(achievement.id);

            return (
              <div
                key={achievement.id}
                className={`rounded-xl p-3 border-2 transition-all ${
                  isUnlocked
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 shadow-sm'
                    : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`text-3xl ${!isUnlocked && 'grayscale'}`}>
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800 text-sm">
                      {achievement.name}
                    </div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {achievement.description}
                    </div>
                    {!isUnlocked && (
                      <div className="text-xs text-gray-500 mt-1">
                        {'type' in achievement && achievement.type === 'workouts'
                          ? `Save ${achievement.requirement} ${achievement.requirement === 1 ? 'workout' : 'workouts'}`
                          : `Send ${achievement.requirement} ${achievement.requirement === 1 ? 'message' : 'messages'}`}
                      </div>
                    )}
                  </div>
                  {isUnlocked && (
                    <div className="text-green-600 text-xl">✓</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Motivational Footer */}
      <div className="mt-6 bg-gradient-to-r from-green-100 to-blue-100 rounded-xl p-4 text-center">
        <p className="text-sm font-semibold text-gray-700">💪 Keep Going!</p>
        <p className="text-xs text-gray-600 mt-1">Every conversation brings you closer to your goals!</p>
      </div>
    </div>
  );
}
