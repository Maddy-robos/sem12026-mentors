"use client";

import { useEffect, useState } from "react";
import { MENTORS } from "@/lib/mentors";
import MentorBreakdown from "./MentorBreakdown";

interface Selection {
  full_name: string;
  email: string;
  region: string;
  language: string;
  mentor_name: string;
  created_at: string;
}

interface Props {
  password: string;
}

export default function AdminDashboard({ password }: Props) {
  const [selections, setSelections] = useState<Selection[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [deleteEmail, setDeleteEmail] = useState("");
  const [deleteMsg, setDeleteMsg] = useState("");

  const headers = { "x-admin-password": password };

  async function fetchData() {
    setLoading(true);
    const res = await fetch("/api/selections", { headers });
    if (res.ok) {
      setSelections(await res.json());
      setFetchError("");
    } else {
      setFetchError("Failed to load data. Check Supabase configuration.");
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete() {
    if (!deleteEmail.includes("@")) return;
    setDeleteMsg("");
    const res = await fetch("/api/selections", {
      method: "DELETE",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ email: deleteEmail }),
    });
    const data = await res.json();
    if (data.deleted) {
      setDeleteMsg("Entry deleted successfully.");
      setDeleteEmail("");
      fetchData();
    } else {
      setDeleteMsg("No entry found with that email.");
    }
  }

  function downloadCsv() {
    const csvHeaders = ["full_name", "email", "region", "language", "mentor_name", "created_at"];
    const rows = selections.map((s) =>
      csvHeaders.map((h) => `"${String(s[h as keyof Selection]).replace(/"/g, '""')}"`).join(",")
    );
    const csv = [csvHeaders.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "selections.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Compute counts
  const counts: Record<string, number> = {};
  for (const s of selections) {
    counts[s.mentor_name] = (counts[s.mentor_name] || 0) + 1;
  }

  if (loading) {
    return <p className="text-center py-8 text-gray-500">Loading dashboard...</p>;
  }

  if (fetchError) {
    return (
      <div className="max-w-md mx-auto mt-12 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
        <p className="font-medium">Error</p>
        <p>{fetchError}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>

      {/* Summary */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <p className="text-lg font-semibold text-green-800">
          Total Registrations: {selections.length}
        </p>
      </div>

      {/* Per-mentor cards */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Per-Mentor Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MENTORS.map((m) => {
            const count = counts[m.name] || 0;
            const pct = Math.round((count / m.maxCapacity) * 100);
            return (
              <div key={m.name} className="border border-gray-200 rounded-lg p-3">
                <p className="font-medium text-sm text-gray-800">{m.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {count} / {m.maxCapacity}
                </p>
                <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${pct >= 100 ? "bg-red-500" : pct >= 75 ? "bg-yellow-500" : "bg-green-500"}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full data table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">All Registrations</h2>
          <button
            onClick={downloadCsv}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium"
          >
            Download CSV
          </button>
        </div>
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2 font-medium text-gray-600">Name</th>
                <th className="text-left p-2 font-medium text-gray-600">Email</th>
                <th className="text-left p-2 font-medium text-gray-600">Region</th>
                <th className="text-left p-2 font-medium text-gray-600">Language</th>
                <th className="text-left p-2 font-medium text-gray-600">Mentor</th>
                <th className="text-left p-2 font-medium text-gray-600">Date</th>
              </tr>
            </thead>
            <tbody>
              {selections.map((s) => (
                <tr key={s.email} className="border-t border-gray-100">
                  <td className="p-2 text-gray-700">{s.full_name}</td>
                  <td className="p-2 text-gray-700">{s.email}</td>
                  <td className="p-2 text-gray-700">{s.region}</td>
                  <td className="p-2 text-gray-700">{s.language}</td>
                  <td className="p-2 text-gray-700">{s.mentor_name}</td>
                  <td className="p-2 text-gray-700">{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-mentor breakdown */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Per-Mentor Breakdown</h2>
        <div className="space-y-2">
          {MENTORS.map((m) => (
            <MentorBreakdown key={m.name} mentorName={m.name} selections={selections} />
          ))}
        </div>
      </div>

      {/* Delete entry */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Delete Entry</h2>
        <div className="flex gap-2">
          <input
            type="email"
            value={deleteEmail}
            onChange={(e) => setDeleteEmail(e.target.value)}
            placeholder="student@example.com"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button
            onClick={handleDelete}
            disabled={!deleteEmail.includes("@")}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            Delete
          </button>
        </div>
        {deleteMsg && <p className="mt-2 text-sm text-gray-600">{deleteMsg}</p>}
      </div>
    </div>
  );
}
