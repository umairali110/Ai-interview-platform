'use client';

import { useAuth } from '@clerk/nextjs';
import { useState } from 'react';

export function ResumeUpload({ onUploaded }: { onUploaded: (resumeId: string) => void }) {
  const { getToken } = useAuth();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    const token = await getToken();
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/resumes/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const resume = await res.json();
    onUploaded(resume.id);
    setUploading(false);
  };

  return (
    <div className="rounded border border-dashed p-4 text-center">
      <input
        type="file"
        accept=".pdf"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        disabled={uploading}
      />
      {uploading && <p className="text-sm text-gray-500 mt-2">Parsing resume...</p>}
    </div>
  );
}
