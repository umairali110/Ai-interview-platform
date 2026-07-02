import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function LandingPage() {
  const { userId } = await auth();

  if (userId) redirect('/dashboard');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-bold">Ace Your Next Technical Interview</h1>
      <p className="max-w-xl text-gray-600">
        Practice with an AI interviewer that asks real technical questions,
        listens to your voice answers, scores you, and builds a personalized
        roadmap to close your gaps.
      </p>
      <div className="flex gap-4">
        <Link href="/sign-up" className="rounded bg-black px-6 py-3 text-white">
          Get Started
        </Link>
        <Link href="/sign-in" className="rounded border px-6 py-3">
          Sign In
        </Link>
      </div>
    </main>
  );
}