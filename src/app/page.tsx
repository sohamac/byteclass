import Link from 'next/link';
import { ArrowRight, Brain, Zap, Shield, BarChart3 } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 px-4 py-24 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-primary blur-3xl" />
          <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-purple-500 blur-3xl" />
        </div>

        <div className="container relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            Now in Beta — Free to use
          </div>

          <h1 className="mb-6 text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            Turn Long Courses Into
            <span className="block bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Bite-Sized Lessons
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-300 sm:text-xl">
            ByteClass uses AI to break down 3-hour YouTube lectures into 60-second
            micro-lessons with interactive quizzes. Zero content loss. Maximum retention.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="group flex items-center gap-2 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:opacity-90"
            >
              Start Learning Free
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/20 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            No credit card required. 3 free courses per month.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">How It Works</h2>
            <p className="mt-3 text-slate-600">
              Three simple steps to transform your learning experience
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: 'Paste Any YouTube URL',
                desc: 'Drop a link to any educational video. Our AI reads the transcript and prepares your personalized learning path in seconds.',
                color: 'text-amber-500 bg-amber-50',
              },
              {
                icon: Brain,
                title: 'AI Smart Chunking',
                desc: 'The entire video is divided into logical 60-90 second segments. No content is skipped — just reorganized for your brain.',
                color: 'text-primary bg-primary/5',
              },
              {
                icon: Shield,
                title: 'Quiz Gates & Review',
                desc: 'Answer a quick MCQ after each segment. Wrong answer? Review the segment and try again. Active recall locks in knowledge.',
                color: 'text-green-500 bg-green-50',
              },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="group relative rounded-2xl border bg-white p-8 shadow-sm transition hover:shadow-md"
              >
                <div className="absolute -top-4 left-8 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                  {i + 1}
                </div>
                <div className={cn('mb-4 inline-flex rounded-xl p-3', feature.color)}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-slate-50 px-4 py-16">
        <div className="container mx-auto max-w-4xl">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {[
              { value: '60s', label: 'Avg lesson length' },
              { value: '100%', label: 'Content preserved' },
              { value: '3x', label: 'Better retention' },
              { value: '0', label: 'Videos hosted by us' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-4 py-20">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">Simple Pricing</h2>
            <p className="mt-3 text-slate-600">
              Start free. Upgrade when you need more.
            </p>
          </div>

          <div className="mx-auto grid max-w-2xl gap-8 md:grid-cols-2">
            <div className="rounded-2xl border bg-white p-8 shadow-sm">
              <h3 className="text-lg font-semibold">Free</h3>
              <p className="mt-1 text-sm text-slate-500">For casual learners</p>
              <p className="mt-4 text-4xl font-bold">
                $0<span className="text-base font-normal text-slate-400">/month</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  3 courses per month
                </li>
                <li className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  AI chunking & quizzes
                </li>
                <li className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                  Basic progress tracking
                </li>
              </ul>
              <Link
                href="/register"
                className="mt-8 block w-full rounded-xl border-2 border-slate-200 py-3 text-center font-semibold transition hover:bg-slate-50"
              >
                Get Started
              </Link>
            </div>

            <div className="relative rounded-2xl border-2 border-primary bg-white p-8 shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground">
                MOST POPULAR
              </div>
              <h3 className="text-lg font-semibold">Premium</h3>
              <p className="mt-1 text-sm text-slate-500">For serious learners</p>
              <p className="mt-4 text-4xl font-bold">
                $10<span className="text-base font-normal text-slate-400">/month</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Unlimited courses
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Flashcard generation
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Deep analytics & streaks
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Priority AI processing
                </li>
              </ul>
              <Link
                href="/register"
                className="mt-8 block w-full rounded-xl bg-primary py-3 text-center font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Upgrade to Premium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white px-4 py-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-500">
            © 2026 ByteClass. Built for learners, by learners.
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link href="/login" className="hover:text-slate-900">Sign In</Link>
            <Link href="/register" className="hover:text-slate-900">Get Started</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
