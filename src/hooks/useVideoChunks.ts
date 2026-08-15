'use client';

import { useState, useCallback, useEffect } from 'react';

interface Chunk {
  id: string;
  index: number;
  startTime: number;
  endTime: number;
  transcript: string;
  summary: string | null;
  questions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string | null;
  }[];
}

interface UseVideoChunksReturn {
  chunks: Chunk[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useVideoChunks(videoId: string): UseVideoChunksReturn {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchChunks = useCallback(
    async (fetchOffset: number, reset = false) => {
      if (isLoading) return;
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/videos/${videoId}/chunks?offset=${fetchOffset}&limit=3`
        );
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to load chunks');
        }

        if (reset) {
          setChunks(data.data.chunks);
        } else {
          setChunks((prev) => [...prev, ...data.data.chunks]);
        }

        setHasMore(data.data.pagination.hasMore);
        setOffset(fetchOffset + data.data.chunks.length);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    },
    [videoId, isLoading]
  );

  useEffect(() => {
    fetchChunks(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoading) return;
    await fetchChunks(offset);
  }, [fetchChunks, offset, hasMore, isLoading]);

  const refresh = useCallback(async () => {
    setOffset(0);
    setHasMore(true);
    await fetchChunks(0, true);
  }, [fetchChunks]);

  return { chunks, isLoading, error, hasMore, loadMore, refresh };
}
