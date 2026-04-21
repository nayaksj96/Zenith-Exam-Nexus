// Custom hook for exam timer
import { useState, useEffect, useCallback } from 'react';

export const useExamTimer = (durationMinutes, onTimeUp) => {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60); // in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  // Start timer
  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  // Pause timer
  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  // Reset timer
  const reset = useCallback(() => {
    setTimeLeft(durationMinutes * 60);
    setIsRunning(false);
    setIsExpired(false);
  }, [durationMinutes]);

  // Update timer every second
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsExpired(true);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, onTimeUp]);

  // Convert to readable format (MM:SS)
  const formatTime = useCallback(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`; 
  }, [timeLeft]);

  return {
    timeLeft,
    isRunning,
    isExpired,
    start,
    pause,
    reset,
    formatTime,
    getTime: () => formatTime(),
    getPercentage: () => Math.round((timeLeft / (durationMinutes * 60)) * 100),
  };
};
