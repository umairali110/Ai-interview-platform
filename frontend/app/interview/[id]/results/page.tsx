'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { api } from '@/lib/api';

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const { getToken } = useAuth();
  const [interview, setInterview] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (!token) return;
      setInterview(await api.getInterview(token, id));
    })();
  }, [id]);

  if (!interview) return <p className="p-8">Loading results...</p>;

  return (
    <main className="mx-auto max-w-2xl p-8 space-y-8">
      <h1 className="text-3xl font-bold">Interview Results</h1>

      <div className="rounded-lg border p-6 text-center">
        <p className="text-sm text-gray-500">Overall Score</p>
        <p className="text-5xl font-bold">{interview.overallScore ?? '–'}/100</p>
      </div>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Strengths</h2>
        <ul className="list-disc pl-5">
          {interview.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Areas to Improve</h2>
        <ul className="list-disc pl-5">
          {interview.weaknesses?.map((w: string, i: number) => <li key={i}>{w}</li>)}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Your Learning Roadmap</h2>
        <div className="space-y-3">
          {interview.roadmap?.map((item: any, i: number) => (
            <div key={i} className="rounded border p-4">
              <p className="font-medium">{item.topic}</p>
              <p className="text-sm text-gray-600">{item.reason}</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-blue-600">
                {item.resources?.map((r: string, j: number) => <li key={j}>{r}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
