'use client';

import Link from 'next/link';
import { Play, Clock, CheckCircle2 } from 'lucide-react';
import { ProgressRing } from '@/components/gamification/ProgressRing';
import { cn } from '@/lib/utils';

interface VideoCardProps {
  id: string;
  youtubeId: string;
  title: string;
  thumbnail: string | null;
  duration: number;
  chunkCount: number;
  completedChunks: number;
  isCompleted: boolean;
}

export function VideoCard({
  id,
  title,
  thumbnail,
  duration,
  chunkCount,
  completedChunks,
  isCompleted,
}: VideoCardProps) {
  const progress = chunkCount > 0 ? (completedChunks / chunkCount) * 100 : 0;

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  return (
    <Link
      href={`/video/${id}`}
      className={cn(
        'group relative rounded-xl border bg-white shadow-sm transition hover:shadow-md',
        isCompleted && 'border-green-200 bg-green-50/30'
      )}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-xl bg-slate-100">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <Play className="h-10 w-10" />
          </div>
        )}

        <div className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
          {formatDuration(duration)}
        </div>

        {isCompleted && (
          <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 backdrop-blur-[1px]">
            <div className="rounded-full bg-green-500 p-2 text-white shadow-lg">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
        )}

        {!isCompleted && progress > 0 && (
          <div className="absolute bottom-2 left-2">
            <ProgressRing progress={progress} size={40} strokeWidth={4}>
              <span className="text-[10px] font-bold">{Math.round(progress)}%</span>
            </ProgressRing>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-slate-900">
          {title}
        </h3>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(duration)}
          </span>
          <span>
            {completedChunks}/{chunkCount} chapters
          </span>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              isCompleted ? 'bg-green-500' : 'bg-primary'
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </Link>
  );
}
