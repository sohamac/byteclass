'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { BookOpen, Loader2 } from 'lucide-react';
import { VideoCard } from '@/components/dashboard/VideoCard';
import { StatsOverview } from '@/components/dashboard/StatsOverview';
import { AddVideoForm } from '@/components/dashboard/AddVideoForm';

interface VideoItem {
  id: string;
  youtubeId: string;
  title: string;
  thumbnail: string | null;
  duration: number;
  chunkCount: number;
  completedChunks: number;
  isCompleted: boolean;
}

interface UserStats {
  totalVideos: number;
  completedVideos: number;
  totalTimeWatched: number;
  averageScore: number;
  currentStreak: number;
  bestStreak: number;
  tier: string;
  remainingQuota: number;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login');
    }
  }, [status]);

  const fetchData = useCallback(async () => {
    if (status !== 'authenticated') return;

    setIsLoading(true);
    try {
      const [videosRes, statsRes] = await Promise.all([
        fetch('/api/videos'),
        fetch('/api/stats'),
      ]);

      const videosData = await videosRes.json();
      const statsData = await statsRes.json();

      if (videosData.success) {
        setVideos(videosData.data);
      }
      if (statsData.success) {
        setStats(statsData.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (status === 'loading' || isLoading) {
    return (
      <main className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Welcome back, {session?.user?.name || session?.user?.email}!
        </p>
      </div>

      {stats && (
        <div className="mb-8">
          <StatsOverview
            totalVideos={stats.totalVideos}
            completedVideos={stats.completedVideos}
            totalTimeWatched={stats.totalTimeWatched}
            averageScore={stats.averageScore}
            currentStreak={stats.currentStreak}
            bestStreak={stats.bestStreak}
          />
        </div>
      )}

      {stats && (
        <div className="mb-8">
          <AddVideoForm
            onVideoAdded={fetchData}
            remainingQuota={stats.remainingQuota}
            tier={stats.tier}
          />
        </div>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold">Your Courses</h2>
        {videos.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center shadow-sm">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-slate-300" />
            <p className="text-lg font-medium text-slate-600">No courses yet</p>
            <p className="text-sm text-slate-400">
              Paste a YouTube URL above to get started!
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                id={video.id}
                youtubeId={video.youtubeId}
                title={video.title}
                thumbnail={video.thumbnail}
                duration={video.duration}
                chunkCount={video.chunkCount}
                completedChunks={video.completedChunks}
                isCompleted={video.isCompleted}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
