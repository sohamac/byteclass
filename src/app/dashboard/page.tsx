import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>
      <p className="text-slate-600">
        Welcome back, {session.user.name || session.user.email}!
      </p>
      <div className="mt-8 rounded-xl border bg-white p-8 shadow-sm">
        <p className="text-slate-500">
          Your learning dashboard will appear here once Sprint 2 is complete.
        </p>
      </div>
    </main>
  );
}
