"use client";

import { useState, useRef, useCallback } from "react";

// All valid language|region -> mentor mappings (from codebase)
const MENTOR_MAP: Record<string, string[]> = {
  "English|India": ["Ketevan", "Puja S Raj", "Prabhav", "Ishvin", "Madhavan", "Tanaya", "Ramesh"],
  "English|USA/Canada": ["Madhavan", "Ashish", "Ketevan"],
  "English|UK/Europe/Africa": ["Ashish", "Prabhav", "Tanaya"],
  "English|Australia/NZ": ["Tanaya", "Prabhav"],
  "Hindi|India": ["Kishore"],
  "Hindi|USA/Canada": ["Kishore"],
  "Hindi|UK/Europe/Africa": ["Kishore"],
  "Hindi|Australia/NZ": ["Kishore"],
  "Hindi+Gujarati|India": ["Prabhav (Hindi+Gujarati)"],
  "Hindi+Marathi|India": ["Chinmay"],
  "Hindi+Marathi|USA/Canada": ["Chinmay"],
  "Hindi+Marathi|UK/Europe/Africa": ["Chinmay"],
  "Hindi+Marathi|Australia/NZ": ["Chinmay"],
};

const VALID_COMBOS: { language: string; region: string; mentorName: string }[] = [];
for (const [key, mentors] of Object.entries(MENTOR_MAP)) {
  const [language, region] = key.split("|");
  for (const mentor of mentors) {
    VALID_COMBOS.push({ language, region, mentorName: mentor });
  }
}

interface Stats {
  ok: number;
  duplicate: number;
  full: number;
  error: number;
  networkError: number;
  completed: number;
  total: number;
  responseTimes: number[];
  perMentor: Record<string, { ok: number; full: number; error: number }>;
  errors: { user: string; detail: string }[];
  startTime: number;
}

function createStats(total: number): Stats {
  return {
    ok: 0, duplicate: 0, full: 0, error: 0, networkError: 0,
    completed: 0, total,
    responseTimes: [],
    perMentor: {},
    errors: [],
    startTime: Date.now(),
  };
}

function generateUser(index: number) {
  const combo = VALID_COMBOS[index % VALID_COMBOS.length];
  const ts = Date.now();
  return {
    fullName: `StressTest User ${index + 1}`,
    email: `stresstest_${index + 1}_${ts}@test-sem12026.example.com`,
    language: combo.language,
    region: combo.region,
    mentorName: combo.mentorName,
  };
}

export default function StressTestPage() {
  const [totalUsers, setTotalUsers] = useState(500);
  const [concurrency, setConcurrency] = useState(20);
  const [adminPassword, setAdminPassword] = useState("sem12026admin");
  const [running, setRunning] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const log = useCallback((msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  }, []);

  const runTest = useCallback(async () => {
    setRunning(true);
    setLogs([]);
    const controller = new AbortController();
    abortRef.current = controller;

    const s = createStats(totalUsers);
    setStats({ ...s });
    log(`Starting stress test: ${totalUsers} users, ${concurrency} concurrent`);

    // Pre-flight
    try {
      const res = await fetch("/api/mentors", { signal: controller.signal });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      log("Pre-flight check passed - app is reachable");
    } catch (err: unknown) {
      log(`Pre-flight FAILED: ${err instanceof Error ? err.message : String(err)}`);
      setRunning(false);
      return;
    }

    // Worker pool
    let nextIndex = 0;

    async function processUser() {
      while (nextIndex < totalUsers && !controller.signal.aborted) {
        const idx = nextIndex++;
        const user = generateUser(idx);
        const label = `User ${idx + 1} → ${user.mentorName}`;
        const start = performance.now();

        try {
          // Step 1: email check
          await fetch(`/api/check-email?email=${encodeURIComponent(user.email)}`, {
            signal: controller.signal,
          });

          // Step 2: mentor slots
          await fetch("/api/mentors", { signal: controller.signal });

          // Step 3: submit
          const submitRes = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user),
            signal: controller.signal,
          });

          const elapsed = performance.now() - start;
          const result = await submitRes.json();

          if (!s.perMentor[user.mentorName]) {
            s.perMentor[user.mentorName] = { ok: 0, full: 0, error: 0 };
          }

          s.responseTimes.push(elapsed);

          switch (result.status) {
            case "ok":
              s.ok++;
              s.perMentor[user.mentorName].ok++;
              break;
            case "duplicate":
              s.duplicate++;
              break;
            case "full":
              s.full++;
              s.perMentor[user.mentorName].full++;
              break;
            default:
              s.error++;
              s.perMentor[user.mentorName].error++;
              s.errors.push({ user: label, detail: JSON.stringify(result) });
              break;
          }
        } catch (err: unknown) {
          if (controller.signal.aborted) return;
          s.networkError++;
          s.errors.push({ user: label, detail: err instanceof Error ? err.message : String(err) });
        }

        s.completed++;

        // Update UI every 10 users
        if (s.completed % 10 === 0 || s.completed === totalUsers) {
          setStats({ ...s, perMentor: { ...s.perMentor } });
        }
        if (s.completed % 50 === 0) {
          log(`Progress: ${s.completed}/${totalUsers} | OK: ${s.ok} | Full: ${s.full} | Errors: ${s.error + s.networkError}`);
        }
      }
    }

    const workers = Array.from({ length: Math.min(concurrency, totalUsers) }, () => processUser());
    await Promise.all(workers);

    setStats({ ...s, perMentor: { ...s.perMentor } });
    log(`Done! ${s.ok} successful, ${s.full} full, ${s.error + s.networkError} errors in ${((Date.now() - s.startTime) / 1000).toFixed(1)}s`);
    setRunning(false);
  }, [totalUsers, concurrency, log]);

  const stopTest = useCallback(() => {
    abortRef.current?.abort();
    setRunning(false);
    log("Test stopped by user");
  }, [log]);

  const cleanup = useCallback(async () => {
    setCleaning(true);
    log("Cleaning up test data...");

    try {
      const res = await fetch("/api/selections", {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) {
        log("Failed to fetch selections. Check admin password.");
        setCleaning(false);
        return;
      }
      const data = await res.json();
      const testEntries = data.filter(
        (s: { email?: string }) => s.email?.includes("@test-sem12026.example.com")
      );
      log(`Found ${testEntries.length} test entries to delete`);

      let deleted = 0;
      for (const entry of testEntries) {
        try {
          const delRes = await fetch("/api/selections", {
            method: "DELETE",
            headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
            body: JSON.stringify({ email: entry.email }),
          });
          if (delRes.ok) deleted++;
        } catch { /* skip */ }
      }

      log(`Cleanup done: ${deleted}/${testEntries.length} deleted`);
    } catch (err: unknown) {
      log(`Cleanup error: ${err instanceof Error ? err.message : String(err)}`);
    }

    setCleaning(false);
  }, [adminPassword, log]);

  // Compute display stats
  const times = stats?.responseTimes ?? [];
  const sorted = [...times].sort((a, b) => a - b);
  const avg = sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
  const p50 = sorted[Math.floor(sorted.length * 0.5)] ?? 0;
  const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
  const p99 = sorted[Math.floor(sorted.length * 0.99)] ?? 0;
  const elapsed = stats ? (Date.now() - stats.startTime) / 1000 : 0;
  const throughput = elapsed > 0 && stats ? stats.completed / elapsed : 0;
  const progress = stats ? (stats.completed / stats.total) * 100 : 0;

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Stress Test Dashboard</h1>
        <p className="text-gray-400 mb-6">
          Simulate {totalUsers} users submitting mentor selections concurrently
        </p>

        {/* Config */}
        <div className="bg-gray-900 rounded-xl p-5 mb-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-3">Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Total Users</label>
              <input
                type="number"
                value={totalUsers}
                onChange={(e) => setTotalUsers(Math.max(1, parseInt(e.target.value) || 1))}
                disabled={running}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Concurrency</label>
              <input
                type="number"
                value={concurrency}
                onChange={(e) => setConcurrency(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                disabled={running}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Admin Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                disabled={running}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white disabled:opacity-50"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            {!running ? (
              <button
                onClick={runTest}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-500 rounded-lg font-semibold transition-colors"
              >
                Run Stress Test
              </button>
            ) : (
              <button
                onClick={stopTest}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-500 rounded-lg font-semibold transition-colors"
              >
                Stop Test
              </button>
            )}
            <button
              onClick={cleanup}
              disabled={running || cleaning}
              className="px-6 py-2.5 bg-yellow-600 hover:bg-yellow-500 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              {cleaning ? "Cleaning..." : "Cleanup Test Data"}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        {stats && (
          <div className="bg-gray-900 rounded-xl p-5 mb-6 border border-gray-800">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Progress: {stats.completed}/{stats.total}</span>
              <span>{progress.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Live Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <StatCard label="Successful" value={stats.ok} color="text-green-400" />
            <StatCard label="Mentor Full" value={stats.full} color="text-yellow-400" />
            <StatCard label="Duplicates" value={stats.duplicate} color="text-blue-400" />
            <StatCard label="Errors" value={stats.error + stats.networkError} color="text-red-400" />
          </div>
        )}

        {/* Response Times */}
        {sorted.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-5 mb-6 border border-gray-800">
            <h2 className="text-lg font-semibold mb-3">Response Times</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
              <TimeCard label="Average" value={avg} />
              <TimeCard label="P50" value={p50} />
              <TimeCard label="P90" value={p90} />
              <TimeCard label="P99" value={p99} />
              <TimeCard label="Throughput" value={throughput} unit="users/s" />
            </div>
          </div>
        )}

        {/* Per-Mentor Breakdown */}
        {stats && Object.keys(stats.perMentor).length > 0 && (
          <div className="bg-gray-900 rounded-xl p-5 mb-6 border border-gray-800">
            <h2 className="text-lg font-semibold mb-3">Per-Mentor Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-800">
                    <th className="text-left py-2 pr-4">Mentor</th>
                    <th className="text-right py-2 px-3">OK</th>
                    <th className="text-right py-2 px-3">Full</th>
                    <th className="text-right py-2 px-3">Error</th>
                    <th className="text-left py-2 px-3">Capacity Bar</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(stats.perMentor)
                    .sort(([, a], [, b]) => b.ok - a.ok)
                    .map(([name, m]) => {
                      const capacity = name.includes("Prabhav") ? 20 : 40;
                      const fillPct = Math.min(100, (m.ok / capacity) * 100);
                      return (
                        <tr key={name} className="border-b border-gray-800/50">
                          <td className="py-2 pr-4 font-medium">{name}</td>
                          <td className="text-right py-2 px-3 text-green-400">{m.ok}</td>
                          <td className="text-right py-2 px-3 text-yellow-400">{m.full}</td>
                          <td className="text-right py-2 px-3 text-red-400">{m.error}</td>
                          <td className="py-2 px-3">
                            <div className="w-full bg-gray-800 rounded-full h-2.5">
                              <div
                                className={`h-full rounded-full ${
                                  fillPct >= 100 ? "bg-red-500" : fillPct >= 75 ? "bg-yellow-500" : "bg-green-500"
                                }`}
                                style={{ width: `${fillPct}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{m.ok}/{capacity}</span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Errors */}
        {stats && stats.errors.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-5 mb-6 border border-red-900/50">
            <h2 className="text-lg font-semibold mb-3 text-red-400">
              Errors ({stats.errors.length})
            </h2>
            <div className="max-h-48 overflow-y-auto space-y-1 text-xs font-mono">
              {stats.errors.slice(0, 50).map((e, i) => (
                <div key={i} className="text-red-300">
                  {e.user}: {e.detail}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Log */}
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h2 className="text-lg font-semibold mb-3">Log</h2>
          <div className="max-h-64 overflow-y-auto space-y-0.5 text-xs font-mono text-gray-400">
            {logs.length === 0 && <div>Waiting to start...</div>}
            {logs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  );
}

function TimeCard({ label, value, unit = "ms" }: { label: string; value: number; unit?: string }) {
  return (
    <div>
      <div className="text-xl font-bold text-white">{value.toFixed(0)}<span className="text-sm text-gray-500 ml-1">{unit}</span></div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}
