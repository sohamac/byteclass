import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  fetchYouTubeMetadata,
  fetchYouTubeTranscript,
  formatTranscriptForAI,
  estimateDuration,
} from '@/lib/youtube';
import { chunkTranscriptWithAI, validateChunkCoverage } from '@/utils/chunking';
import { assertCourseLimit } from '@/utils/subscription';
import { createVideoSchema } from '@/utils/validators';
import { checkRateLimit } from '@/lib/ratelimit';
import {
  AppError,
  AuthenticationError,
  ValidationError,
  RateLimitError,
  AIServiceError,
  NotFoundError,
} from '@/lib/errors';

/**
 * POST /api/videos
 * Creates a new video entry by:
 * 1. Validating the YouTube URL
 * 2. Checking auth + rate limits + freemium
 * 3. Fetching metadata & transcript
 * 4. AI chunking + quiz generation
 * 5. Saving everything to the database
 */
export async function POST(req: Request) {
  try {
    // ── 1. Authentication ───────────────────────────────────────────────────
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }
    const userId = session.user.id;

    // ── 2. Rate Limiting ────────────────────────────────────────────────────
    const { allowed: rateAllowed } = await checkRateLimit(userId);
    if (!rateAllowed) {
      throw new RateLimitError();
    }

    // ── 3. Input Validation ─────────────────────────────────────────────────
    const body = await req.json();
    const parsed = createVideoSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid YouTube URL format');
    }
    const { youtubeUrl } = parsed.data;

    // ── 4. Freemium Check ───────────────────────────────────────────────────
    await assertCourseLimit(userId);

    // ── 5. Check for Duplicate ──────────────────────────────────────────────
    const existingVideo = await prisma.video.findFirst({
      where: { youtubeId: youtubeUrl, userId },
    });
    if (existingVideo) {
      return NextResponse.json(
        {
          success: true,
          data: { id: existingVideo.id, message: 'Video already processed' },
        },
        { status: 200 }
      );
    }

    // ── 6. Fetch YouTube Metadata ───────────────────────────────────────────
    const metadata = await fetchYouTubeMetadata(youtubeUrl);

    // ── 7. Fetch Transcript ─────────────────────────────────────────────────
    const transcriptSegments = await fetchYouTubeTranscript(youtubeUrl);
    const formattedTranscript = formatTranscriptForAI(transcriptSegments);
    const estimatedDuration = estimateDuration(transcriptSegments);

    // ── 8. AI Chunking ──────────────────────────────────────────────────────
    const processedChunks = await chunkTranscriptWithAI(formattedTranscript);

    // ── 9. Validate Coverage ────────────────────────────────────────────────
    const coverage = validateChunkCoverage(processedChunks, estimatedDuration);
    if (!coverage.valid) {
      console.warn('[Chunk Coverage Warning]', coverage.issues);
      // We log warnings but don't block — the AI might have slightly different timing
    }

    // ── 10. Save to Database ────────────────────────────────────────────────
    const video = await prisma.$transaction(async (tx) => {
      // Create video
      const newVideo = await tx.video.create({
        data: {
          youtubeId: youtubeUrl,
          title: metadata.title,
          description: null,
          duration: estimatedDuration || metadata.duration,
          thumbnail: metadata.thumbnail,
          userId,
        },
      });

      // Create chunks + questions
      for (let i = 0; i < processedChunks.length; i++) {
        const chunk = processedChunks[i];
        const newChunk = await tx.chunk.create({
          data: {
            videoId: newVideo.id,
            index: i,
            startTime: chunk.startTime,
            endTime: chunk.endTime,
            transcript: chunk.transcript,
            summary: chunk.summary,
          },
        });

        for (const q of chunk.questions) {
          await tx.question.create({
            data: {
              chunkId: newChunk.id,
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation,
            },
          });
        }
      }

      // Increment course count
      await tx.subscription.update({
        where: { userId },
        data: { courseCount: { increment: 1 } },
      });

      return newVideo;
    });

    // ── 11. Return Response ─────────────────────────────────────────────────
    return NextResponse.json(
      {
        success: true,
        data: {
          id: video.id,
          youtubeId: video.youtubeId,
          title: video.title,
          thumbnail: video.thumbnail,
          duration: video.duration,
          chunkCount: processedChunks.length,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    // ── Error Handling ──────────────────────────────────────────────────────
    console.error('[POST /api/videos]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process video. Please try again.',
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/videos
 * List all videos for the authenticated user.
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      throw new AuthenticationError();
    }

    const videos = await prisma.video.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        chunks: { select: { id: true } },
        progress: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: videos.map((v) => {
        const progress = v.progress?.[0];
        return {
          id: v.id,
          youtubeId: v.youtubeId,
          title: v.title,
          thumbnail: v.thumbnail,
          duration: v.duration,
          createdAt: v.createdAt,
          chunkCount: v.chunks.length,
          completedChunks: progress?.currentChunk || 0,
          isCompleted: progress?.completed || false,
        };
      }),
    });
  } catch (error) {
    console.error('[GET /api/videos]', error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch videos', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
