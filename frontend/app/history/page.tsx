'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { api } from '@/lib/api';

interface Interview {
  id: string;
  role: string;
  level: string;
  status: string;
  overallScore: number | null;
  createdAt: string;
}

function getScoreColor(score: number | null) {
  if (score === null) return 'text-gray-400';
  if (score >= 75) return 'text-green-600';
  if (score >= 50) return 'text-yellow-600';
  return 'text-red-600';
}

function getScoreBg(score: number | null) {
  if (score === null) return 'bg-gray-100';
  if (score >= 75) return 'bg-green-50 border-green-200';
  if (score >= 50) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
}

function getStatusBadge(status: string) {
  const map: Record<string, string> = {
    COMPLETED: 'bg-green-100 text-green-700',
    IN_PROGRESS: 'bg-blue-100 text-blue-700',
    PENDING: 'bg-gray-100 text-gray-600',
    ABANDONED: 'bg-red-100 text-red-700',
  };
  return map[status] || 'bg-gray-100 text-gray-600';
}

export default function HistoryPage() {
  const { getToken, isLoaded } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (!token) return;
      const data: any = await api.history(token);
      setInterviews(data);
      setLoading(false);
    })();
  }, []);

  if (!isLoaded || loading) {
    return (
      <div className="flex justify-center py-20">
        <p className="text-gray-400">Loading history...</p>
      </div>
    );
  }

  // Stats
  const completed = interviews.filter((i) => i.status === 'COMPLETED');
  const avgScore =
    completed.length > 0
      ? Math.round(
          completed.reduce((sum, i) => sum + (i.overallScore || 0), 0) /
            completed.length
        )
      : null;
  const bestScore =
    completed.length > 0
      ? Math.max(...completed.map((i) => i.overallScore || 0))
      : null;

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Interview History</h1>
        <p className="text-gray-500 mt-1">Track your progress over time</p>
      </div>

      {/* Stats Cards */}
      {completed.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border bg-white p-5 text-center shadow-sm">
            <p className="text-3xl font-bold text-black">{interviews.length}</p>
            <p className="text-sm text-gray-500 mt-1">Total Interviews</p>
          </div>
          <div className="rounded-xl border bg-white p-5 text-center shadow-sm">
            <p className="text-3xl font-bold text-blue-600">{avgScore ?? '–'}</p>
            <p className="text-sm text-gray-500 mt-1">Average Score</p>
          </div>
          <div className="rounded-xl border bg-white p-5 text-center shadow-sm">
            <p className="text-3xl font-bold text-green-600">{bestScore ?? '–'}</p>
            <p className="text-sm text-gray-500 mt-1">Best Score</p>
          </div>
        </div>
      )}

      {/* Interview List */}
      {interviews.length === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center shadow-sm">
          <p className="text-4xl mb-4">🎯</p>
          <p className="text-lg font-medium text-gray-700">No interviews yet</p>
          <p className="text-gray-400 mt-1 mb-6">Start your first mock interview to see results here</p>
          <Link
            href="/dashboard"
            className="rounded-lg bg-black px-6 py-2 text-white text-sm font-medium hover:bg-gray-800"
          >
            Start Interview
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => (
            <Link
              key={interview.id}
              href={`/interview/${interview.id}/results`}
              className={`flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow ${
                interview.status === 'COMPLETED' ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {/* Left side */}
              <div className="flex items-center gap-4">
                {/* Score circle */}
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full border-2 ${getScoreBg(interview.overallScore)}`}
                >
                  <span className={`text-lg font-bold ${getScoreColor(interview.overallScore)}`}>
                    {interview.overallScore ?? '–'}
                  </span>
                </div>

                {/* Info */}
                <div>
                  <p className="font-semibold text-gray-900">
                    {interview.role}
                  </p>
                  <p className="text-sm text-gray-500">
                    {interview.level} •{' '}
                    {new Date(interview.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Right side */}
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(interview.status)}`}
                >
                  {interview.status}
                </span>
                {interview.status === 'COMPLETED' && (
                  <span className="text-gray-400 text-sm">View Results →</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}