'use client';

import { useEffect, useState } from 'react';

interface CelebrationModalProps {
  type: 'levelup' | 'achievement';
  title: string;
  description: string;
  icon: string;
  color?: string;
  onClose: () => void;
}

export default function CelebrationModal({
  type,
  title,
  description,
  icon,
  color = '#10b981',
  onClose,
}: CelebrationModalProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Trigger animation
    setTimeout(() => setShow(true), 10);

    // Auto-close after 4 seconds
    const timer = setTimeout(() => {
      handleClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
      {/* Confetti Effect */}
      {show && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'][
                  Math.floor(Math.random() * 5)
                ],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <div
        className={`pointer-events-auto bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full transform transition-all duration-300 ${
          show ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
        style={{ borderWidth: '4px', borderColor: color }}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center">
          {/* Icon with pulse animation */}
          <div className={`text-8xl mb-4 ${show ? 'animate-bounce-in' : ''}`}>{icon}</div>

          {/* Type Badge */}
          {type === 'levelup' && (
            <div className="inline-block bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-1 rounded-full text-sm font-bold mb-3">
              🎉 LEVEL UP!
            </div>
          )}
          {type === 'achievement' && (
            <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold mb-3">
              🏆 ACHIEVEMENT UNLOCKED!
            </div>
          )}

          {/* Title */}
          <h2 className="text-3xl font-bold mb-2" style={{ color }}>
            {title}
          </h2>

          {/* Description */}
          <p className="text-gray-600 text-lg">{description}</p>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="mt-6 px-8 py-3 rounded-full font-semibold text-white transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: color }}
          >
            Awesome!
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes bounce-in {
          0% {
            transform: scale(0);
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
          }
        }

        .animate-confetti {
          animation: confetti linear forwards;
        }

        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
      `}</style>
    </div>
  );
}
