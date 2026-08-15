import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AuthenticationError, AppError } from '@/lib/errors';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }
    const userId = session.user.id;

    const videos = await prisma.video.findMany({
      where: { userId },
      include: {
        progress: true,
        chunks: { select: { id: true } },
      },
    });

    const progressRecords = videos
      .flatMap((v) => v.progress)
      .filter(Boolean);

    const totalVideos = videos.length;
    const completedVideos = progressRecords.filter((p) => p?.completed).length;
    const totalTimeWatched = videos.reduce(
      (sum, v) => sum + (v.duration || 0),
      0
    ) / 60;

    const averageScore =
      progressRecords.length > 0
        ? Math.round(
            progressRecords.reduce((sum, p) => sum + (p?.score || 0), 0) /
              progressRecords.length
          )
        : 0;

    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    const streak = await calculateStreak(userId);
    const bestStreak = subscription?.courseCount || 0;

    return NextResponse.json({
      success: true,
      data: {
        totalVideos,
        completedVideos,
        totalTimeWatched: Math.round(totalTimeWatched),
        averageScore,
        currentStreak: streak,
        bestStreak: Math.max(streak, bestStreak),
        tier: subscription?.tier || 'free',
        remainingQuota:
          subscription?.tier === 'premium'
            ? Infinity
            : Math.max(0, 3 - (subscription?.courseCount || 0)),
      },
    });
  } catch (error) {
    console.error('[GET /api/stats]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch stats', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}

async function calculateStreak(userId: string): Promise<number> {
  const progressRecords = await prisma.progress.findMany({
    where: { userId, totalQuestions: { gt: 0 } },
    orderBy: { updatedAt: 'desc' },
    select: { updatedAt: true },
  });

  if (progressRecords.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let checkDate = new Date(today);

  for (const record of progressRecords) {
    const recordDate = new Date(record.updatedAt);
    recordDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor(
      (checkDate.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0 || diffDays === 1) {
      streak++;
      checkDate = recordDate;
    } else {
      break;
    }
  }

  return streak;
}
