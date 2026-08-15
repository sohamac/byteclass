'use client';

import { Flame, Trophy, Target, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakBadgeProps {
  streak: number;
  bestStreak: number;
  className?: string;
}

export function StreakBadge({ streak, bestStreak, className }: StreakBadgeProps) {
  const getStreakColor = () => {
    if (streak >= 30) return 'text-orange-500 bg-orange-50 border-orange-200';
    if (streak >= 14) return 'text-amber-500 bg-amber-50 border-amber-200';
    if (streak >= 7) return 'text-yellow-500 bg-yellow-50 border-yellow-200';
    if (streak >= 3) return 'text-blue-500 bg-blue-50 border-blue-200';
    return 'text-slate-400 bg-slate-50 border-slate-200';
  };

  const getStreakIcon = () => {
    if (streak >= 30) return <Trophy className="h-5 w-5" />;
    if (streak >= 7) return <Flame className="h-5 w-5" />;
    if (streak >= 3) return <Zap className="h-5 w-5" />;
    return <Target className="h-5 w-5" />;
  };

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border-2 p-4',
        getStreakColor(),
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
        {getStreakIcon()}
      </div>
      <div>
        <p className="text-2xl font-bold leading-none">{streak}</p>
        <p className="text-xs font-medium opacity-70">day streak</p>
        {bestStreak > streak && (
          <p className="text-xs opacity-50">Best: {bestStreak}</p>
        )}
      </div>
    </div>
  );
}
