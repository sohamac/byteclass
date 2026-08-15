'use client';

import { Check, Lock, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimelineChunk {
  id: string;
  index: number;
  startTime: number;
  endTime: number;
  summary: string | null;
}

interface ChapterTimelineProps {
  chunks: TimelineChunk[];
  currentIndex: number;
  completedIndices: number[];
  onChunkClick: (index: number) => void;
}

export function ChapterTimeline({
  chunks,
  currentIndex,
  completedIndices,
  onChunkClick,
}: ChapterTimelineProps) {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getChunkStatus = (index: number) => {
    if (completedIndices.includes(index)) return 'completed';
    if (index === currentIndex) return 'current';
    if (index < currentIndex) return 'unlocked';
    return 'locked';
  };

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Chapters
      </h3>
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {chunks.map((chunk) => {
          const status = getChunkStatus(chunk.index);
          const isClickable = status !== 'locked';

          return (
            <button
              key={chunk.id}
              onClick={() => isClickable && onChunkClick(chunk.index)}
              disabled={!isClickable}
              className={cn(
                'flex w-full items-start gap-3 rounded-lg p-3 text-left transition',
                status === 'current' && 'bg-primary/10 ring-1 ring-primary',
                status === 'completed' && 'bg-green-50 hover:bg-green-100',
                status === 'unlocked' && 'hover:bg-slate-50',
                status === 'locked' && 'opacity-50 cursor-not-allowed',
                isClickable && 'cursor-pointer'
              )}
            >
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  status === 'completed' && 'bg-green-500 text-white',
                  status === 'current' && 'bg-primary text-primary-foreground',
                  status === 'unlocked' && 'bg-slate-200 text-slate-700',
                  status === 'locked' && 'bg-slate-100 text-slate-400'
                )}
              >
                {status === 'completed' ? (
                  <Check className="h-4 w-4" />
                ) : status === 'locked' ? (
                  <Lock className="h-3 w-3" />
                ) : status === 'current' ? (
                  <Play className="h-3 w-3" />
                ) : (
                  chunk.index + 1
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-sm font-medium truncate',
                    status === 'current' && 'text-primary',
                    status === 'locked' && 'text-slate-400'
                  )}
                >
                  {chunk.summary || `Chapter ${chunk.index + 1}`}
                </p>
                <p className="text-xs text-slate-400">
                  {formatTime(chunk.startTime)} – {formatTime(chunk.endTime)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
