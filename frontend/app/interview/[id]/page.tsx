'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { api } from '@/lib/api';

interface Question {
  id: string;
  prompt: string;
  order: number;
}

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { getToken } = useAuth();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [role, setRole] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (!token) return;
      const interview: any = await api.getInterview(token, id);
      setQuestions(interview.questions);
      setRole(interview.role);
      setLoading(false);
    })();
  }, [id]);

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex + 1 === questions.length;

  const handleSubmit = async () => {
    if (!currentQuestion || !answer.trim()) return;
    setSubmitting(true);
    setError('');

    try {
      const token = await getToken();
      if (!token) throw new Error('Not authenticated');

      await api.submitAnswer(token, id, {
        questionId: currentQuestion.id,
        answerText: answer.trim(),
      });

      if (!isLast) {
        setCurrentIndex((i) => i + 1);
        setAnswer('');
      } else {
        await api.completeInterview(token, id);
        router.push(`/interview/${id}/results`);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading interview...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{role} Interview</h1>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
          Question {currentIndex + 1} of {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-black transition-all"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <p className="text-sm font-medium text-gray-500 mb-2">Question {currentIndex + 1}</p>
        <p className="text-lg font-medium leading-relaxed">{currentQuestion?.prompt}</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Your Answer</label>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer here..."
          rows={8}
          className="w-full rounded-lg border border-gray-300 p-4 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black resize-none"
        />
        <p className="text-xs text-gray-400 text-right">{answer.length} characters</p>
      </div>

      {error && (
        <div className="rounded bg-red-50 border border-red-200 p-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleSubmit}
          disabled={submitting || !answer.trim()}
          className="flex-1 rounded-lg bg-black py-3 text-white font-medium disabled:opacity-40 hover:bg-gray-800 transition-colors"
        >
          {submitting
            ? 'Submitting...'
            : isLast
            ? 'Finish Interview'
            : 'Next Question →'}
        </button>
      </div>

    </main>
  );
}