import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AuthenticationError, NotFoundError, AppError } from '@/lib/errors';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }

    const { id: videoId } = await params;

    const video = await prisma.video.findFirst({
      where: { id: videoId, userId: session.user.id },
      select: { id: true },
    });

    if (!video) {
      throw new NotFoundError('Video not found');
    }

    const progress = await prisma.progress.findUnique({
      where: {
        userId_videoId: {
          userId: session.user.id,
          videoId,
        },
      },
    });

    if (!progress) {
      return NextResponse.json({
        success: true,
        data: {
          currentChunk: 0,
          completed: false,
          score: 0,
          totalQuestions: 0,
          correctAnswers: 0,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        currentChunk: progress.currentChunk,
        completed: progress.completed,
        score: progress.score,
        totalQuestions: progress.totalQuestions,
        correctAnswers: progress.correctAnswers,
      },
    });
  } catch (error) {
    console.error('[GET /api/videos/:id/progress]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch progress', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
