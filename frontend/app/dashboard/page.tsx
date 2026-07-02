'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { api } from '@/lib/api';

const ROLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Engineer',
  'DevOps Engineer',
  'Data Scientist',
  'Mobile Developer',
  'UI/UX Designer',
  'Other',
];

const LEVELS = ['Junior', 'Mid', 'Senior'];

// ✅ Component BAHAR hai — re-render pe reset nahi hoga
function ResumeUploadWithName({
  onUploaded,
}: {
  onUploaded: (id: string, name: string) => void;
}) {
  const { getToken } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (file: File) => {
    setUploading(true);
    setUploadError('');
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/resumes/upload`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        },
      );

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Upload failed: ${err}`);
      }

      const resume = await res.json();
      onUploaded(resume.id, file.name);
    } catch (e: any) {
      setUploadError(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="flex flex-col items-center justify-center w-full rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 cursor-pointer hover:border-gray-400 hover:bg-gray-100 transition-all">
        <span className="text-3xl mb-2">📎</span>
        {uploading ? (
          <span className="text-sm text-gray-500">⏳ Resume parse ho raha hai...</span>
        ) : (
          <>
            <span className="text-sm font-medium text-gray-700">
              Click karo ya file drag karo
            </span>
            <span className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, TXT • Max 5MB</span>
          </>
        )}
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          className="hidden"
          disabled={uploading}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </label>
      {uploadError && (
        <p className="text-xs text-red-500 mt-2">{uploadError}</p>
      )}
    </div>
  );
}

// ✅ Main component
export default function DashboardPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState('Frontend Engineer');
  const [customRole, setCustomRole] = useState('');
  const [level, setLevel] = useState('Mid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState('');

  const finalRole = role === 'Other' ? customRole : role;

  const handleResumeUploaded = (id: string, name: string) => {
    setResumeId(id);
    setResumeName(name);
  };

  const startInterview = async () => {
    if (!finalRole.trim()) return;
    setLoading(true);
    setError('');
    try {
      const token = await getToken();
      if (!token) throw new Error('Not authenticated');
      const interview: any = await api.createInterview(token, {
        role: finalRole,
        level,
        resumeId: resumeId ?? undefined,
      });
      router.push(`/interview/${interview.id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) return <p className="p-8">Loading...</p>;
  if (!isSignedIn) return <p className="p-8">Please sign in.</p>;

  return (
    <main className="mx-auto max-w-2xl p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Start a Mock Interview</h1>
        <p className="text-gray-500 mt-1">AI tumhare liye 5 custom questions generate karega</p>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm space-y-6">

        {/* Resume Upload */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📄 Resume Upload{' '}
            <span className="text-gray-400 font-normal">(Optional — resume se personalized questions milenge)</span>
          </label>

          {resumeId ? (
            <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="text-sm font-medium text-green-800">Resume uploaded!</p>
                  <p className="text-xs text-green-600">{resumeName}</p>
                </div>
              </div>
              <button
                onClick={() => { setResumeId(null); setResumeName(''); }}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Remove
              </button>
            </div>
          ) : (
            <ResumeUploadWithName onUploaded={handleResumeUploaded} />
          )}
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            💼 Role Select karo
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium text-left transition-all ${
                  role === r
                    ? 'border-black bg-black text-white'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          {role === 'Other' && (
            <input
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. Machine Learning Engineer"
              className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-black focus:outline-none"
            />
          )}
        </div>

        {/* Level Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            📊 Experience Level
          </label>
          <div className="flex gap-3">
            {LEVELS.map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`flex-1 rounded-lg border py-3 text-sm font-medium transition-all ${
                  level === l
                    ? 'border-black bg-black text-white'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
          <p className="text-sm text-blue-700">
            <strong>📝 Kya hoga:</strong> 5 questions for{' '}
            <strong>{finalRole || 'your role'}</strong> at <strong>{level}</strong> level.
            {resumeId
              ? ' ✅ Resume se personalized questions milenge!'
              : ' Resume upload karo for better questions.'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Start Button */}
        <button
          onClick={startInterview}
          disabled={loading || !finalRole.trim()}
          className="w-full rounded-lg bg-black py-4 text-white font-semibold disabled:opacity-40 hover:bg-gray-800 transition-colors"
        >
          {loading ? '⏳ Questions generate ho rahi hain...' : '🚀 Start Interview'}
        </button>

      </div>
    </main>
  );
}