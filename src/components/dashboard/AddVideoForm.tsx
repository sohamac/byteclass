'use client';

import { useState } from 'react';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddVideoFormProps {
  onVideoAdded: () => void;
  remainingQuota: number;
  tier: string;
}

export function AddVideoForm({
  onVideoAdded,
  remainingQuota,
  tier,
}: AddVideoFormProps) {
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const isFreeTier = tier === 'free';
  const isQuotaExceeded = isFreeTier && remainingQuota <= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim() || isQuotaExceeded) return;

    setIsProcessing(true);
    setError('');

    try {
      const res = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtubeUrl }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'Failed to process video');
      } else {
        setYoutubeUrl('');
        onVideoAdded();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Add a New Course</h2>
        {isFreeTier && (
          <span
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium',
              remainingQuota > 0
                ? 'bg-primary/10 text-primary'
                : 'bg-red-50 text-red-600'
            )}
          >
            {remainingQuota} free processes remaining this month
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="url"
          placeholder={
            isQuotaExceeded
              ? 'Upgrade to Premium for unlimited access'
              : 'Paste YouTube URL here...'
          }
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          disabled={isQuotaExceeded || isProcessing}
          className={cn(
            'flex-1 rounded-lg border px-4 py-2 outline-none transition focus:ring-2 focus:ring-primary',
            isQuotaExceeded && 'cursor-not-allowed bg-slate-50 text-slate-400'
          )}
          required
        />
        <button
          type="submit"
          disabled={isQuotaExceeded || isProcessing || !youtubeUrl.trim()}
          className={cn(
            'flex items-center gap-2 rounded-lg px-6 py-2 font-semibold text-white transition',
            isQuotaExceeded
              ? 'cursor-not-allowed bg-slate-300'
              : 'bg-primary hover:opacity-90 disabled:opacity-50'
          )}
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Process
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {isQuotaExceeded && (
        <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          <p className="font-medium">Free tier limit reached</p>
          <p className="mt-1">
            You&apos;ve used all 3 free course processes this month.{' '}
            <button className="font-semibold text-primary underline hover:no-underline">
              Upgrade to Premium
            </button>{' '}
            for unlimited access.
          </p>
        </div>
      )}
    </div>
  );
}
