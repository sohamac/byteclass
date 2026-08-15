'use client';

import { Award, Star, Crown, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CompletionBadgeProps {
  completedVideos: number;
  className?: string;
}

export function CompletionBadge({ completedVideos, className }: CompletionBadgeProps) {
  const getBadge = () => {
    if (completedVideos >= 50) return { icon: Crown, label: 'Grandmaster', color: 'text-purple-500 bg-purple-50 border-purple-200' };
    if (completedVideos >= 20) return { icon: Award, label: 'Expert', color: 'text-amber-500 bg-amber-50 border-amber-200' };
    if (completedVideos >= 10) return { icon: Star, label: 'Scholar', color: 'text-blue-500 bg-blue-50 border-blue-200' };
    if (completedVideos >= 5) return { icon: Medal, label: 'Learner', color: 'text-green-500 bg-green-50 border-green-200' };
    return { icon: Star, label: 'Beginner', color: 'text-slate-400 bg-slate-50 border-slate-200' };
  };

  const badge = getBadge();
  const Icon = badge.icon;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border-2 p-4',
        badge.color,
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-bold">{badge.label}</p>
        <p className="text-xs opacity-70">{completedVideos} courses completed</p>
      </div>
    </div>
  );
}
