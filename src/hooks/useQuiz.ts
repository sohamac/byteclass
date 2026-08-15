'use client';

import { useState, useCallback } from 'react';

interface QuizResult {
  correct: boolean;
  correctIndex: number;
  explanation: string | null;
  nextChunkUnlocked: boolean;
}

interface UseQuizReturn {
  result: QuizResult | null;
  isSubmitting: boolean;
  error: string | null;
  submitAnswer: (
    videoId: string,
    chunkIndex: number,
    selectedIndex: number
  ) => Promise<QuizResult | null>;
  reset: () => void;
}

export function useQuiz(): UseQuizReturn {
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitAnswer = useCallback(
    async (
      videoId: string,
      chunkIndex: number,
      selectedIndex: number
    ): Promise<QuizResult | null> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const res = await fetch(`/api/videos/${videoId}/quiz`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chunkIndex, selectedIndex }),
        });

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to submit answer');
        }

        setResult(data.data);
        return data.data;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, isSubmitting, error, submitAnswer, reset };
}
