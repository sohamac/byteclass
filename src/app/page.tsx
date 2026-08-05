import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-6 text-5xl font-extrabold tracking-tight text-slate-900">
            ByteClass
          </h1>
          <p className="mb-8 text-xl text-slate-600">
            Turn long YouTube courses into bite-sized, interactive micro-lessons.
            <br />
            <span className="text-primary font-semibold">
              Zero content loss. Maximum retention.
            </span>
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/dashboard"
              className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-lg transition hover:opacity-90"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-4xl gap-8 md:grid-cols-3">
          {[
            {
              title: '🎬 Smart Chunking',
              desc: 'AI divides 3-hour lectures into 60-90 second micro-lessons without skipping a word.',
            },
            {
              title: '🧠 Active Recall',
              desc: 'Quiz gates after every segment. Wrong answer? Review and try again.',
            },
            {
              title: '⚡ Dynamic Loading',
              desc: 'Start learning in under 10 seconds. No waiting for the full video to process.',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
              <p className="text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
