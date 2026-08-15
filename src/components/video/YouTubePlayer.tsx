'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

// YouTube IFrame API types
declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YouTubePlayerProps {
  videoId: string;
  startTime: number;
  endTime: number;
  onSegmentEnd: () => void;
  onReady?: () => void;
  isPlaying: boolean;
}

export function YouTubePlayer({
  videoId,
  startTime,
  endTime,
  onSegmentEnd,
  onReady,
  isPlaying,
}: YouTubePlayerProps) {
  const playerRef = useRef<YTPlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [apiReady, setApiReady] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load YouTube IFrame API script
  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScript = document.getElementsByTagName('script')[0];
    firstScript.parentNode?.insertBefore(tag, firstScript);

    window.onYouTubeIframeAPIReady = () => {
      setApiReady(true);
    };

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  // Initialize / re-initialize player when videoId or segment changes
  useEffect(() => {
    if (!apiReady || !containerRef.current) return;

    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const container = containerRef.current;
    const playerId = `yt-player-${videoId}-${startTime}`;

    const playerDiv = document.createElement('div');
    playerDiv.id = playerId;
    container.innerHTML = '';
    container.appendChild(playerDiv);

    const player = new window.YT.Player(playerId, {
      videoId,
      playerVars: {
        start: startTime,
        autoplay: isPlaying ? 1 : 0,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        controls: 1,
        disablekb: 0,
        fs: 1,
      },
      events: {
        onReady: (event) => {
          playerRef.current = event.target;
          if (isPlaying) {
            event.target.seekTo(startTime, true);
            event.target.playVideo();
          }
          onReady?.();
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            intervalRef.current = setInterval(() => {
              const currentTime = event.target.getCurrentTime();
              if (currentTime >= endTime - 0.5) {
                event.target.pauseVideo();
                if (intervalRef.current) {
                  clearInterval(intervalRef.current);
                  intervalRef.current = null;
                }
                onSegmentEnd();
              }
            }, 500);
          } else if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
          }
        },
      },
    });

    playerRef.current = player as unknown as YTPlayer;

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Player might already be destroyed
        }
        playerRef.current = null;
      }
    };
  }, [apiReady, videoId, startTime, endTime, onSegmentEnd, onReady]);

  // Handle play/pause from parent
  useEffect(() => {
    if (!playerRef.current) return;

    if (isPlaying) {
      playerRef.current.seekTo(startTime, true);
      playerRef.current.playVideo();
    } else {
      playerRef.current.pauseVideo();
    }
  }, [isPlaying, startTime]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-video w-full overflow-hidden rounded-xl bg-black"
    >
      {!apiReady && (
        <div className="flex h-full items-center justify-center text-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
        </div>
      )}
    </div>
  );
}
