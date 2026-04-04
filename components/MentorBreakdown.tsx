"use client";

import { useState } from "react";

interface Selection {
  full_name: string;
  email: string;
  region: string;
  language: string;
  mentor_name: string;
  created_at: string;
}

interface Props {
  mentorName: string;
  selections: Selection[];
}

export default function MentorBreakdown({ mentorName, selections }: Props) {
  const [open, setOpen] = useState(false);
  const mentorSelections = selections.filter((s) => s.mentor_name === mentorName);

  return (
    <div className="border border-gray-200 rounded-lg">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50"
      >
        <span className="font-medium text-sm text-gray-800">
          {mentorName} ({mentorSelections.length})
        </span>
        <span className="text-gray-400 text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-gray-200 p-3">
          {mentorSelections.length === 0 ? (
            <p className="text-sm text-gray-400">No registrations yet.</p>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="pb-1">Name</th>
                  <th className="pb-1">Email</th>
                  <th className="pb-1">Region</th>
                  <th className="pb-1">Language</th>
                </tr>
              </thead>
              <tbody>
                {mentorSelections.map((s) => (
                  <tr key={s.email} className="text-gray-700">
                    <td className="py-0.5">{s.full_name}</td>
                    <td className="py-0.5">{s.email}</td>
                    <td className="py-0.5">{s.region}</td>
                    <td className="py-0.5">{s.language}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
