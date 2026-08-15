import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AuthenticationError, NotFoundError, AppError } from '@/lib/errors';
import { z } from 'zod';

const querySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(10).default(3),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/videos/:id/chunks?offset=0&limit=3
 * Fetch chunks in batches for dynamic loading.
 * This is the backbone of the "TikTok-style" infinite scroll experience.
 */
export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }

    const { id } = await params;

    // Parse query params
    const { searchParams } = new URL(req.url);
    const query = querySchema.safeParse({
      offset: searchParams.get('offset'),
      limit: searchParams.get('limit'),
    });
    if (!query.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid query parameters', code: 'VALIDATION_ERROR' },
        { status: 400 }
      );
    }
    const { offset, limit } = query.data;

    // Verify video ownership
    const video = await prisma.video.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true },
    });
    if (!video) {
      throw new NotFoundError('Video not found');
    }

    // Fetch chunks with pagination
    const chunks = await prisma.chunk.findMany({
      where: { videoId: id },
      orderBy: { index: 'asc' },
      skip: offset,
      take: limit,
      include: {
        questions: {
          select: {
            id: true,
            question: true,
            options: true,
            correctIndex: true,
            explanation: true,
          },
        },
      },
    });

    // Check if there are more chunks
    const totalChunks = await prisma.chunk.count({
      where: { videoId: id },
    });

    return NextResponse.json({
      success: true,
      data: {
        chunks: chunks.map((c) => ({
          id: c.id,
          index: c.index,
          startTime: c.startTime,
          endTime: c.endTime,
          transcript: c.transcript,
          summary: c.summary,
          questions: c.questions,
        })),
        pagination: {
          offset,
          limit,
          total: totalChunks,
          hasMore: offset + chunks.length < totalChunks,
        },
      },
    });
  } catch (error) {
    console.error('[GET /api/videos/:id/chunks]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch chunks', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
