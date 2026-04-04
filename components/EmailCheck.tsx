"use client";

import { useState } from "react";

interface EmailCheckProps {
  onClear: () => void;
}

export default function EmailCheck({ onClear }: EmailCheckProps) {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<{
    exists: boolean;
    selection?: { mentorName: string; region: string; language: string };
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCheck() {
    if (!email.includes("@")) return;
    setLoading(true);
    const res = await fetch(`/api/check-email?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Enter your email to check if you&apos;ve already submitted
      </label>
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setResult(null);
            onClear();
          }}
          placeholder="your.email@example.com"
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          onClick={handleCheck}
          disabled={!email.includes("@") || loading}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Checking..." : "Check"}
        </button>
      </div>
      {result?.exists && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          You&apos;ve already selected <strong>{result.selection?.mentorName}</strong> (Region:{" "}
          {result.selection?.region}, Language: {result.selection?.language}). No need to submit again.
        </div>
      )}
    </div>
  );
}
