'use client';

import { useState } from 'react';
import { X, RotateCcw, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
}

interface QuizModalProps {
  isOpen: boolean;
  question: QuizQuestion;
  onSubmit: (selectedIndex: number) => void;
  onSkipReview: () => void;
  result: {
    correct: boolean;
    correctIndex: number;
    explanation: string | null;
  } | null;
  isSubmitting: boolean;
}

export function QuizModal({
  isOpen,
  question,
  onSubmit,
  onSkipReview,
  result,
  isSubmitting,
}: QuizModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (selectedIndex === null) return;
    onSubmit(selectedIndex);
  };

  const handleRetry = () => {
    setSelectedIndex(null);
    onSkipReview();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Quick Check</h2>
          {!result && (
            <button
              onClick={onSkipReview}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Question */}
        <p className="mb-6 text-base font-medium leading-relaxed text-slate-800">
          {question.question}
        </p>

        {/* Options */}
        <div className="mb-6 space-y-2">
          {question.options.map((option, index) => {
            const isSelected = selectedIndex === index;
            const isCorrect = result && index === result.correctIndex;
            const isWrong = result && isSelected && !result.correct;

            return (
              <button
                key={index}
                onClick={() => !result && setSelectedIndex(index)}
                disabled={!!result}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition',
                  !result &&
                    isSelected &&
                    'border-primary bg-primary/5',
                  !result &&
                    !isSelected &&
                    'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                  isCorrect && 'border-green-500 bg-green-50',
                  isWrong && 'border-red-500 bg-red-50',
                  result && !isCorrect && !isWrong && 'border-slate-100 opacity-60'
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    !result &&
                      isSelected &&
                      'bg-primary text-primary-foreground',
                    !result &&
                      !isSelected &&
                      'bg-slate-100 text-slate-600',
                    isCorrect && 'bg-green-500 text-white',
                    isWrong && 'bg-red-500 text-white',
                    result && !isCorrect && !isWrong && 'bg-slate-100 text-slate-400'
                  )}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-sm">{option}</span>
                {isCorrect && <CheckCircle className="ml-auto h-5 w-5 text-green-500" />}
                {isWrong && <XCircle className="ml-auto h-5 w-5 text-red-500" />}
              </button>
            );
          })}
        </div>

        {/* Result / Explanation */}
        {result && (
          <div
            className={cn(
              'mb-4 rounded-xl p-4',
              result.correct ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            )}
          >
            <p className="mb-1 font-semibold">
              {result.correct ? 'Correct! 🎉' : 'Not quite right'}
            </p>
            {result.explanation && (
              <p className="text-sm opacity-90">{result.explanation}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {!result ? (
            <button
              onClick={handleSubmit}
              disabled={selectedIndex === null || isSubmitting}
              className={cn(
                'flex-1 rounded-xl py-3 font-semibold text-white transition',
                selectedIndex !== null && !isSubmitting
                  ? 'bg-primary hover:opacity-90'
                  : 'bg-slate-300 cursor-not-allowed'
              )}
            >
              {isSubmitting ? 'Checking...' : 'Submit Answer'}
            </button>
          ) : result.correct ? (
            <button
              onClick={onSkipReview}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Next Chapter
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <>
              <button
                onClick={handleRetry}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-primary py-3 font-semibold text-primary transition hover:bg-primary/5"
              >
                <RotateCcw className="h-4 w-4" />
                Review & Retry
              </button>
              <button
                onClick={onSkipReview}
                className="rounded-xl px-4 py-3 text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                Skip
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
