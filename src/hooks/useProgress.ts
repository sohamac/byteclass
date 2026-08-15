'use client';

import { useState, useCallback, useEffect } from 'react';

interface Progress {
  currentChunk: number;
  completed: boolean;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
}

interface UseProgressReturn {
  progress: Progress | null;
  isLoading: boolean;
  error: string | null;
  markChunkComplete: (chunkIndex: number, wasCorrect: boolean) => void;
  refresh: () => Promise<void>;
}

export function useProgress(videoId: string): UseProgressReturn {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/videos/${videoId}/progress`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to load progress');
      }

      setProgress(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setProgress({
        currentChunk: 0,
        completed: false,
        score: 0,
        totalQuestions: 0,
        correctAnswers: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const markChunkComplete = useCallback(
    (chunkIndex: number, wasCorrect: boolean) => {
      setProgress((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentChunk: chunkIndex + 1,
          totalQuestions: prev.totalQuestions + 1,
          correctAnswers: prev.correctAnswers + (wasCorrect ? 1 : 0),
          score: Math.round(
            ((prev.correctAnswers + (wasCorrect ? 1 : 0)) /
              (prev.totalQuestions + 1)) *
              100
          ),
        };
      });
    },
    []
  );

  return { progress, isLoading, error, markChunkComplete, refresh: fetchProgress };
}
