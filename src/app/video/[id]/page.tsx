'use client';

import { useState, useCallback, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { YouTubePlayer } from '@/components/video/YouTubePlayer';
import { ChapterTimeline } from '@/components/video/ChapterTimeline';
import { QuizModal } from '@/components/quiz/QuizModal';
import { useVideoChunks } from '@/hooks/useVideoChunks';
import { useQuiz } from '@/hooks/useQuiz';
import { useProgress } from '@/hooks/useProgress';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function VideoPage() {
  const params = useParams();
  const videoId = params.id as string;

  const { chunks, isLoading: chunksLoading, hasMore, loadMore } = useVideoChunks(videoId);
  const { result, isSubmitting, submitAnswer, reset: resetQuiz } = useQuiz();
  const { progress, markChunkComplete } = useProgress(videoId);

  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [videoMetadata, setVideoMetadata] = useState<{
    youtubeId: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/videos/${videoId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setVideoMetadata(data.data);
        }
      });
  }, [videoId]);

  useEffect(() => {
    if (progress && progress.currentChunk > currentChunkIndex) {
      setCurrentChunkIndex(progress.currentChunk);
    }
  }, [progress, currentChunkIndex]);

  const currentChunk = chunks[currentChunkIndex];
  const completedIndices = Array.from(
    { length: currentChunkIndex },
    (_, i) => i
  );

  useEffect(() => {
    if (currentChunkIndex >= chunks.length - 2 && hasMore) {
      loadMore();
    }
  }, [currentChunkIndex, chunks.length, hasMore, loadMore]);

  const handleSegmentEnd = useCallback(() => {
    setIsPlaying(false);
    setShowQuiz(true);
  }, []);

  const handleQuizSubmit = useCallback(
    async (selectedIndex: number) => {
      if (!currentChunk) return;

      const quizResult = await submitAnswer(
        videoId,
        currentChunk.index,
        selectedIndex
      );

      if (quizResult) {
        markChunkComplete(currentChunk.index, quizResult.correct);
      }
    },
    [currentChunk, videoId, submitAnswer, markChunkComplete]
  );

  const handleQuizClose = useCallback(() => {
    setShowQuiz(false);
    resetQuiz();

    if (result?.correct) {
      setCurrentChunkIndex((prev) => prev + 1);
      setIsPlaying(true);
    } else if (result && !result.correct) {
      setIsPlaying(true);
    }
  }, [result, resetQuiz]);

  const handleChunkClick = useCallback((index: number) => {
    setCurrentChunkIndex(index);
    setIsPlaying(true);
    resetQuiz();
    setShowQuiz(false);
  }, [resetQuiz]);

  if (chunksLoading && chunks.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!videoMetadata || !currentChunk) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">
        Video not found or still loading...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="border-b bg-white">
        <div className="container mx-auto flex h-14 items-center gap-4 px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <h1 className="truncate text-sm font-semibold">{videoMetadata.title}</h1>
          {progress && (
            <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-primary/10 px-2 py-1 font-medium text-primary">
                {progress.correctAnswers}/{progress.totalQuestions} correct
              </span>
              <span>{progress.score}%</span>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto grid gap-6 px-4 py-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <YouTubePlayer
            videoId={videoMetadata.youtubeId}
            startTime={currentChunk.startTime}
            endTime={currentChunk.endTime}
            onSegmentEnd={handleSegmentEnd}
            isPlaying={isPlaying}
          />

          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                Chapter {currentChunk.index + 1}
              </span>
              <span className="text-xs text-slate-400">
                {Math.floor(currentChunk.startTime / 60)}:
                {String(currentChunk.startTime % 60).padStart(2, '0')} –{' '}
                {Math.floor(currentChunk.endTime / 60)}:
                {String(currentChunk.endTime % 60).padStart(2, '0')}
              </span>
            </div>
            <p className="text-sm text-slate-600">
              {currentChunk.summary || currentChunk.transcript.slice(0, 200) + '...'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-1">
          <ChapterTimeline
            chunks={chunks}
            currentIndex={currentChunkIndex}
            completedIndices={completedIndices}
            onChunkClick={handleChunkClick}
          />
        </div>
      </div>

      {currentChunk.questions[0] && (
        <QuizModal
          isOpen={showQuiz}
          question={currentChunk.questions[0]}
          onSubmit={handleQuizSubmit}
          onSkipReview={handleQuizClose}
          result={result}
          isSubmitting={isSubmitting}
        />
      )}
    </main>
  );
}
