import { z } from 'zod';
import { openai } from '@/lib/openai';
import {
  AppError,
  AIServiceError,
  ValidationError,
} from '@/lib/errors';
import type { TranscriptSegment } from '@/lib/youtube';

// ── Output Schemas ──────────────────────────────────────────────────────────

const questionSchema = z.object({
  question: z.string().min(10),
  options: z.array(z.string()).length(4),
  correct_index: z.number().int().min(0).max(3),
  explanation: z.string().min(10),
});

const chunkSchema = z.object({
  start_timestamp: z.number().int().min(0),
  end_timestamp: z.number().int().min(0),
  segment_text: z.string().min(20),
  summary: z.string().min(10),
  mcq_question: questionSchema,
});

const aiResponseSchema = z.object({
  chunks: z.array(chunkSchema).min(1),
});

// ── Types ───────────────────────────────────────────────────────────────────

export interface ProcessedChunk {
  startTime: number;
  endTime: number;
  transcript: string;
  summary: string;
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

// ── Prompt ──────────────────────────────────────────────────────────────────

function buildChunkingPrompt(formattedTranscript: string): string {
  return `You are an expert educational content designer and instructional coach.

Your task: divide the following YouTube lecture transcript into logical 60–90 second learning segments.

For EACH segment you must provide:
1. start_timestamp  — exact start time in SECONDS (integer, from the transcript timestamps)
2. end_timestamp    — exact end time in SECONDS (integer, from the transcript timestamps)
3. segment_text     — the FULL verbatim transcript text for that segment (do NOT summarize or skip sentences)
4. summary          — 2-3 sentences summarizing the key concepts in this segment
5. mcq_question     — one multiple-choice question that tests COMPREHENSION (not just recall of a single word)
   - "options": array of exactly 4 choices
   - "correct_index": 0-based index of the correct answer
   - "explanation": 1-2 sentences explaining why the correct answer is right

CRITICAL RULES:
- Use the timestamps [M:SS] provided in the transcript.
- Do NOT skip ANY content. Every sentence must belong to exactly one segment.
- Break ONLY at natural topic or concept transitions.
- Each segment must represent 60–90 seconds of actual video time.
- Questions must require understanding the concept, not just spotting a keyword.
- Output MUST be valid JSON with NO markdown formatting.

Transcript:
${formattedTranscript}

Return JSON in this exact shape:
{
  "chunks": [
    {
      "start_timestamp": 0,
      "end_timestamp": 72,
      "segment_text": "...",
      "summary": "...",
      "mcq_question": {
        "question": "...",
        "options": ["...", "...", "...", "..."],
        "correct_index": 0,
        "explanation": "..."
      }
    }
  ]
}`;
}

// ── Core Function ───────────────────────────────────────────────────────────

/**
 * Send a transcript to OpenAI and receive chunked segments with quizzes.
 * This is the heart of ByteClass.
 */
export async function chunkTranscriptWithAI(
  formattedTranscript: string
): Promise<ProcessedChunk[]> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a precise educational AI. Always return valid JSON. Never skip content.',
        },
        {
          role: 'user',
          content: buildChunkingPrompt(formattedTranscript),
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // low creativity = consistent, predictable output
      max_tokens: 16000,
    });

    const rawContent = response.choices[0]?.message?.content;
    if (!rawContent) {
      throw new AIServiceError('OpenAI returned empty content');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      throw new AIServiceError('OpenAI returned invalid JSON');
    }

    const validated = aiResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.error('[AI Validation Error]', validated.error.flatten());
      throw new ValidationError('AI output failed schema validation');
    }

    // Transform to internal format
    return validated.data.chunks.map((chunk) => ({
      startTime: chunk.start_timestamp,
      endTime: chunk.end_timestamp,
      transcript: chunk.segment_text,
      summary: chunk.summary,
      questions: [
        {
          question: chunk.mcq_question.question,
          options: chunk.mcq_question.options,
          correctIndex: chunk.mcq_question.correct_index,
          explanation: chunk.mcq_question.explanation,
        },
      ],
    }));
  } catch (error) {
    if (error instanceof AppError) throw error;

    console.error('[Chunking Error]', error);
    throw new AIServiceError(
      'Failed to process video with AI. Please try again later.'
    );
  }
}

/**
 * Validate that chunks cover the full transcript without gaps or overlaps.
 * This is a safety check to ensure the AI didn't skip content.
 */
export function validateChunkCoverage(
  chunks: ProcessedChunk[],
  totalDuration: number
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  if (chunks.length === 0) {
    issues.push('No chunks generated');
    return { valid: false, issues };
  }

  // Check for gaps
  for (let i = 1; i < chunks.length; i++) {
    const prev = chunks[i - 1];
    const curr = chunks[i];
    if (curr.startTime > prev.endTime) {
      issues.push(
        `Gap detected between chunk ${i - 1} (${prev.endTime}s) and chunk ${i} (${curr.startTime}s)`
      );
    }
    if (curr.startTime < prev.endTime) {
      issues.push(
        `Overlap detected between chunk ${i - 1} and chunk ${i}`
      );
    }
  }

  // Check first chunk starts at 0
  if (chunks[0].startTime !== 0) {
    issues.push(`First chunk does not start at 0 (starts at ${chunks[0].startTime}s)`);
  }

  // Check last chunk reaches near the end
  const lastChunk = chunks[chunks.length - 1];
  if (lastChunk.endTime < totalDuration * 0.9) {
    issues.push(
      `Last chunk ends at ${lastChunk.endTime}s but video is ~${totalDuration}s. Content may be missing.`
    );
  }

  return { valid: issues.length === 0, issues };
}
