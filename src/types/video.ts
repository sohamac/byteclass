export interface VideoSummary {
  id: string;
  youtubeId: string;
  title: string;
  thumbnail: string | null;
  duration: number;
  createdAt: Date;
  chunkCount: number;
}

export interface VideoDetail extends VideoSummary {
  description: string | null;
  chunks: ChunkSummary[];
}

export interface ChunkSummary {
  id: string;
  index: number;
  startTime: number;
  endTime: number;
  summary: string | null;
  questionCount: number;
}
