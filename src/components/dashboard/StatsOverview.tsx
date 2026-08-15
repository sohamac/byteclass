'use client';

import { BookOpen, Clock, Target, TrendingUp } from 'lucide-react';
import { StreakBadge } from '@/components/gamification/StreakBadge';
import { CompletionBadge } from '@/components/gamification/CompletionBadge';

interface StatsOverviewProps {
  totalVideos: number;
  completedVideos: number;
  totalTimeWatched: number;
  averageScore: number;
  currentStreak: number;
  bestStreak: number;
}

export function StatsOverview({
  totalVideos,
  completedVideos,
  totalTimeWatched,
  averageScore,
  currentStreak,
  bestStreak,
}: StatsOverviewProps) {
  const stats = [
    {
      label: 'Courses',
      value: totalVideos,
      icon: BookOpen,
      color: 'text-blue-500 bg-blue-50',
    },
    {
      label: 'Completed',
      value: completedVideos,
      icon: Target,
      color: 'text-green-500 bg-green-50',
    },
    {
      label: 'Time Watched',
      value: `${Math.round(totalTimeWatched)}m`,
      icon: Clock,
      color: 'text-purple-500 bg-purple-50',
    },
    {
      label: 'Avg Score',
      value: `${averageScore}%`,
      icon: TrendingUp,
      color: 'text-amber-500 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center gap-2">
              <div className={cn('rounded-lg p-1.5', stat.color)}>
                <stat.icon className="h-4 w-4" />
              </div>
              <span className="text-xs font-medium text-slate-500">
                {stat.label}
              </span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StreakBadge streak={currentStreak} bestStreak={bestStreak} />
        <CompletionBadge completedVideos={completedVideos} />
      </div>
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
