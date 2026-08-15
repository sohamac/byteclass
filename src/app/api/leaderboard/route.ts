import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const topLearners = await prisma.user.findMany({
      take: 10,
      orderBy: {
        progress: {
          _count: 'desc',
        },
      },
      select: {
        id: true,
        name: true,
        image: true,
        progress: {
          where: { completed: true },
          select: { id: true },
        },
        _count: {
          select: { progress: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: topLearners.map((user, index) => ({
        rank: index + 1,
        name: user.name || 'Anonymous Learner',
        image: user.image,
        completedCourses: user.progress.length,
        totalAttempts: user._count.progress,
      })),
    });
  } catch (error) {
    console.error('[GET /api/leaderboard]', error);

    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
