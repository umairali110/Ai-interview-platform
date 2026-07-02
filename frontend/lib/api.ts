const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

/**
 * Wraps fetch with the Clerk session token attached.
 * Call from client components: const token = await getToken()
 */
export async function apiFetch<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }
  return res.json();
}

export const api = {
  createInterview: (token: string, data: { role: string; level: string; resumeId?: string }) =>
    apiFetch('/interviews', token, { method: 'POST', body: JSON.stringify(data) }),

  getInterview: (token: string, id: string) => apiFetch(`/interviews/${id}`, token),

  submitAnswer: (
    token: string,
    id: string,
    data: { questionId: string; answerText: string; audioUrl?: string },
  ) => apiFetch(`/interviews/${id}/answer`, token, { method: 'POST', body: JSON.stringify(data) }),

  completeInterview: (token: string, id: string) =>
    apiFetch(`/interviews/${id}/complete`, token, { method: 'POST' }),

  history: (token: string) => apiFetch('/interviews/history', token),
};
