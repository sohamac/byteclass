import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AuthenticationError, NotFoundError, AppError } from '@/lib/errors';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/videos/:id
 * Fetch a single video with all its chunks and questions.
 */
export async function GET(_req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }

    const { id } = await params;

    const video = await prisma.video.findFirst({
      where: { id, userId: session.user.id },
      include: {
        chunks: {
          orderBy: { index: 'asc' },
          include: {
            questions: true,
          },
        },
      },
    });

    if (!video) {
      throw new NotFoundError('Video not found');
    }

    return NextResponse.json({
      success: true,
      data: {
        id: video.id,
        youtubeId: video.youtubeId,
        title: video.title,
        description: video.description,
        thumbnail: video.thumbnail,
        duration: video.duration,
        createdAt: video.createdAt,
        chunks: video.chunks.map((chunk) => ({
          id: chunk.id,
          index: chunk.index,
          startTime: chunk.startTime,
          endTime: chunk.endTime,
          transcript: chunk.transcript,
          summary: chunk.summary,
          questions: chunk.questions.map((q) => ({
            id: q.id,
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
          })),
        })),
      },
    });
  } catch (error) {
    console.error('[GET /api/videos/:id]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch video', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
