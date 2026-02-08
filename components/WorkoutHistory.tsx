'use client';

import { useState, useEffect } from 'react';
import { SavedWorkout, getSavedWorkouts, deleteWorkout, clearAllWorkouts, exportWorkoutsText, exportWorkoutsJSON } from '@/lib/storage';

interface WorkoutHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WorkoutHistory({ isOpen, onClose }: WorkoutHistoryProps) {
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<SavedWorkout | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadWorkouts();
    }
  }, [isOpen]);

  const loadWorkouts = () => {
    setWorkouts(getSavedWorkouts());
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this workout?')) {
      deleteWorkout(id);
      loadWorkouts();
      if (selectedWorkout?.id === id) {
        setSelectedWorkout(null);
      }
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all saved workouts? This cannot be undone.')) {
      clearAllWorkouts();
      loadWorkouts();
      setSelectedWorkout(null);
    }
  };

  const handleExport = (format: 'json' | 'text') => {
    const content = format === 'json' ? exportWorkoutsJSON() : exportWorkoutsText();
    const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness-workouts.${format === 'json' ? 'json' : 'txt'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-2xl h-full flex flex-col shadow-xl">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Saved Workouts ({workouts.length})</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {workouts.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p>No saved workouts yet.</p>
              <p className="text-sm mt-2">Click "Save Workout" during a conversation to save it here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {workouts.map((workout) => (
                <div
                  key={workout.id}
                  className={`border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedWorkout?.id === workout.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedWorkout(selectedWorkout?.id === workout.id ? null : workout)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">{workout.title}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(workout.id);
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(workout.timestamp).toLocaleString()}
                  </p>
                  {selectedWorkout?.id === workout.id && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-gray-700 whitespace-pre-wrap">{workout.content}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {workouts.length > 0 && (
          <div className="border-t p-4 space-y-2">
            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('text')}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                Export as Text
              </button>
              <button
                onClick={() => handleExport('json')}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                Export as JSON
              </button>
            </div>
            <button
              onClick={handleClearAll}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
            >
              Clear All Workouts
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
