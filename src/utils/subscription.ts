import { prisma } from '@/lib/prisma';
import { ForbiddenError } from '@/lib/errors';

const FREE_MONTHLY_LIMIT = 3;

/**
 * Check if a user is allowed to process a new video.
 * Free users: 3 videos per calendar month.
 * Premium users: unlimited.
 */
export async function checkCourseLimit(
  userId: string
): Promise<{ allowed: boolean; remaining: number; tier: string }> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  if (!subscription) {
    // Auto-create free subscription if missing
    await prisma.subscription.create({
      data: {
        userId,
        tier: 'free',
        courseCount: 0,
        monthKey: getCurrentMonthKey(),
      },
    });
    return { allowed: true, remaining: FREE_MONTHLY_LIMIT - 1, tier: 'free' };
  }

  // Reset counter if month changed
  const currentMonth = getCurrentMonthKey();
  if (subscription.monthKey !== currentMonth) {
    await prisma.subscription.update({
      where: { userId },
      data: {
        monthKey: currentMonth,
        courseCount: 0,
      },
    });
    subscription.courseCount = 0;
    subscription.monthKey = currentMonth;
  }

  if (subscription.tier === 'premium') {
    return { allowed: true, remaining: Infinity, tier: 'premium' };
  }

  const remaining = FREE_MONTHLY_LIMIT - subscription.courseCount;
  return {
    allowed: remaining > 0,
    remaining: Math.max(0, remaining),
    tier: 'free',
  };
}

/**
 * Increment the user's processed video count after successful creation.
 */
export async function incrementCourseCount(userId: string): Promise<void> {
  await prisma.subscription.update({
    where: { userId },
    data: {
      courseCount: { increment: 1 },
    },
  });
}

function getCurrentMonthKey(): string {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

/**
 * Wrapper that throws if the user has exceeded their limit.
 */
export async function assertCourseLimit(userId: string): Promise<void> {
  const { allowed, remaining } = await checkCourseLimit(userId);
  if (!allowed) {
    throw new ForbiddenError(
      `Free tier limit reached. You can process ${remaining} more videos this month. Upgrade to Premium for unlimited access.`
    );
  }
}
