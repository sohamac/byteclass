import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  AuthenticationError,
  NotFoundError,
  ValidationError,
  AppError,
} from '@/lib/errors';
import { z } from 'zod';

const submitSchema = z.object({
  chunkIndex: z.number().int().min(0),
  selectedIndex: z.number().int().min(0).max(3),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }
    const userId = session.user.id;

    const { id: videoId } = await params;

    const body = await req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid quiz submission');
    }
    const { chunkIndex, selectedIndex } = parsed.data;

    const video = await prisma.video.findFirst({
      where: { id: videoId, userId },
      include: {
        chunks: {
          where: { index: chunkIndex },
          include: { questions: true },
        },
      },
    });

    if (!video) {
      throw new NotFoundError('Video not found');
    }

    const chunk = video.chunks[0];
    if (!chunk) {
      throw new NotFoundError('Chunk not found');
    }

    const question = chunk.questions[0];
    if (!question) {
      throw new NotFoundError('Question not found');
    }

    const isCorrect = selectedIndex === question.correctIndex;

    const progress = await prisma.progress.upsert({
      where: {
        userId_videoId: {
          userId,
          videoId,
        },
      },
      update: {
        currentChunk: isCorrect ? chunkIndex + 1 : chunkIndex,
        totalQuestions: { increment: 1 },
        correctAnswers: { increment: isCorrect ? 1 : 0 },
        completed: isCorrect && chunkIndex === video.chunks.length - 1,
        score: 0,
      },
      create: {
        userId,
        videoId,
        currentChunk: isCorrect ? chunkIndex + 1 : 0,
        totalQuestions: 1,
        correctAnswers: isCorrect ? 1 : 0,
        completed: false,
        score: isCorrect ? 100 : 0,
      },
    });

    const updatedProgress = await prisma.progress.update({
      where: { id: progress.id },
      data: {
        score: Math.round((progress.correctAnswers / progress.totalQuestions) * 100),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        correct: isCorrect,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
        nextChunkUnlocked: isCorrect,
        progress: {
          currentChunk: updatedProgress.currentChunk,
          score: updatedProgress.score,
          completed: updatedProgress.completed,
        },
      },
    });
  } catch (error) {
    console.error('[POST /api/videos/:id/quiz]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to submit answer', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
