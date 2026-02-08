'use client';

import { useState, useEffect, useRef } from 'react';
import { getSessionId, resetSession } from '@/lib/session';
import { sendMessage } from '@/lib/api';
import { saveWorkout } from '@/lib/storage';
import { incrementMessageCount, incrementWorkoutsSaved, ACHIEVEMENTS, LEVELS } from '@/lib/gamification';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import LoadingIndicator from './LoadingIndicator';
import SaveButton from './SaveButton';
import WorkoutHistory from './WorkoutHistory';
import GamificationSidebar from './GamificationSidebar';
import CelebrationModal from './CelebrationModal';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: string;
}

interface Celebration {
  type: 'levelup' | 'achievement';
  title: string;
  description: string;
  icon: string;
  color?: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSessionId(getSessionId());

    // Add welcome message
    setMessages([
      {
        id: 'welcome',
        content: "Welcome to your AI Fitness Coach! 💪 I'm here to help you with workout plans, nutrition advice, form tips, and motivation. What are your fitness goals?",
        isUser: false,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    // Track message and check for level-ups/achievements
    const { leveledUp, newLevel, newAchievements } = incrementMessageCount();

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content,
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    // Dispatch event for gamification sidebar to update
    window.dispatchEvent(new Event('progress-updated'));

    try {
      const response = await sendMessage(content, sessionId);

      // Add AI response
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        content: response.response,
        isUser: false,
        timestamp: response.timestamp,
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Show celebrations after AI response
      if (leveledUp && newLevel) {
        setTimeout(() => {
          setCelebration({
            type: 'levelup',
            title: newLevel.name,
            description: `You've reached Level ${newLevel.id}!`,
            icon: newLevel.icon,
            color: newLevel.color,
          });
        }, 500);
      } else if (newAchievements.length > 0) {
        setTimeout(() => {
          const achievement = newAchievements[0]; // Show first achievement
          setCelebration({
            type: 'achievement',
            title: achievement.name,
            description: achievement.description,
            icon: achievement.icon,
          });
        }, 500);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get response';
      setError(errorMessage);

      // Add error message to chat
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        content: `Sorry, I encountered an error: ${errorMessage}. Please try again.`,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWorkout = () => {
    const conversation = messages
      .filter((m) => !m.id.startsWith('welcome') && !m.id.startsWith('error'))
      .map((m) => `${m.isUser ? 'You' : 'Coach'}: ${m.content}`)
      .join('\n\n');

    if (conversation.trim()) {
      const title = `Workout Plan - ${new Date().toLocaleDateString()}`;
      saveWorkout({
        title,
        content: conversation,
        sessionId,
      });

      // Track workout saved and check for achievements
      const { newAchievements } = incrementWorkoutsSaved();
      window.dispatchEvent(new Event('progress-updated'));

      // Show achievement if unlocked
      if (newAchievements.length > 0) {
        const achievement = newAchievements[0];
        setCelebration({
          type: 'achievement',
          title: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
        });
      }

      alert('✅ Workout saved successfully!');
    }
  };

  const handleNewConversation = () => {
    if (confirm('Start a new conversation? Your current chat will be cleared (but any saved workouts will remain).')) {
      setMessages([
        {
          id: 'welcome',
          content: "Welcome back! 🎉 I'm ready to help with your fitness journey. What would you like to work on today?",
          isUser: false,
          timestamp: new Date().toISOString(),
        },
      ]);
      setSessionId(resetSession());
      setError(null);
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-5 shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold flex items-center space-x-2">
                <span>💪</span>
                <span>AI Fitness Coach</span>
              </h1>
              <p className="text-sm text-green-100 mt-1">Your personal training buddy!</p>
            </div>
            <div className="flex space-x-3">
              <SaveButton onClick={handleSaveWorkout} disabled={messages.length <= 1} />
              <button
                onClick={() => setShowHistory(true)}
                className="px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-2xl hover:bg-white/30 transition-all flex items-center space-x-2 transform hover:scale-105 active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span>History</span>
              </button>
              <button
                onClick={handleNewConversation}
                className="px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-2xl hover:bg-white/30 transition-all transform hover:scale-105 active:scale-95"
              >
                New Chat
              </button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message.content}
              isUser={message.isUser}
              timestamp={message.timestamp}
            />
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <LoadingIndicator />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <ChatInput onSend={handleSendMessage} disabled={isLoading} />
      </div>

      {/* Gamification Sidebar */}
      <GamificationSidebar />

      {/* Workout History Modal */}
      <WorkoutHistory isOpen={showHistory} onClose={() => setShowHistory(false)} />

      {/* Celebration Modal */}
      {celebration && (
        <CelebrationModal
          type={celebration.type}
          title={celebration.title}
          description={celebration.description}
          icon={celebration.icon}
          color={celebration.color}
          onClose={() => setCelebration(null)}
        />
      )}
    </div>
  );
}
