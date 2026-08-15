import { YoutubeTranscript } from 'youtube-transcript';
import {
  AppError,
  NotFoundError,
  AIServiceError,
} from './errors';

export interface YouTubeMetadata {
  title: string;
  author: string;
  thumbnail: string;
  duration: number; // seconds (estimated if unavailable)
}

export interface TranscriptSegment {
  text: string;
  offset: number; // start time in seconds
  duration: number;
}

/**
 * Fetch YouTube video metadata using the oEmbed API.
 * No API key required. Falls back gracefully on errors.
 */
export async function fetchYouTubeMetadata(
  videoId: string
): Promise<YouTubeMetadata> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) {
      throw new NotFoundError('Video not found or not embeddable');
    }

    const data = (await res.json()) as {
      title: string;
      author_name: string;
      thumbnail_url: string;
    };

    return {
      title: data.title,
      author: data.author_name,
      thumbnail: data.thumbnail_url,
      duration: 0, // oEmbed does not expose duration; we estimate later
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new NotFoundError('Failed to fetch video metadata');
  }
}

/**
 * Fetch the full transcript of a YouTube video.
 * Returns segments with precise timestamps.
 */
export async function fetchYouTubeTranscript(
  videoId: string
): Promise<TranscriptSegment[]> {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);

    if (!transcript || transcript.length === 0) {
      throw new NotFoundError(
        'No transcript available for this video. Ensure captions are enabled.'
      );
    }

    return transcript.map((item) => ({
      text: item.text,
      offset: Math.round(item.offset),
      duration: Math.round(item.duration),
    }));
  } catch (error) {
    if (error instanceof AppError) throw error;

    const message =
      error instanceof Error ? error.message : 'Unknown transcript error';

    if (message.includes('Transcript is disabled')) {
      throw new NotFoundError(
        'Transcripts are disabled for this video.'
      );
    }
    if (message.includes('No transcripts are available')) {
      throw new NotFoundError(
        'No transcripts found. The video may not have captions.'
      );
    }

    throw new AIServiceError(`Transcript fetch failed: ${message}`);
  }
}

/**
 * Format transcript segments into an AI-friendly string with timestamps.
 * Example: [1:23] Hello and welcome...
 */
export function formatTranscriptForAI(segments: TranscriptSegment[]): string {
  return segments
    .map((seg) => {
      const m = Math.floor(seg.offset / 60);
      const s = seg.offset % 60;
      const ts = `${m}:${s.toString().padStart(2, '0')}`;
      return `[${ts}] ${seg.text}`;
    })
    .join('\n');
}

/**
 * Estimate total video duration from transcript segments.
 */
export function estimateDuration(segments: TranscriptSegment[]): number {
  if (segments.length === 0) return 0;
  const last = segments[segments.length - 1];
  return last.offset + last.duration;
}
