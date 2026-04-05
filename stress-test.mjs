/**
 * Stress Test: 500 concurrent user submissions
 * Target: https://sem12026-mentors-six.vercel.app/
 *
 * Tests the full submission flow:
 *   1. Check email availability
 *   2. Fetch mentor slot counts
 *   3. Submit mentor selection
 *
 * Distributes users across all valid language/region/mentor combos.
 * Reports success, duplicates, full slots, and errors.
 */

const BASE_URL = process.env.BASE_URL || "https://sem12026-mentors-six.vercel.app";
const TOTAL_USERS = parseInt(process.env.TOTAL_USERS || "500", 10);
const CONCURRENCY = parseInt(process.env.CONCURRENCY || "20", 10);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "sem12026admin";

// All valid language|region -> mentor mappings (from codebase)
const MENTOR_MAP = {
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

// Flatten into a list of valid combos
const VALID_COMBOS = [];
for (const [key, mentors] of Object.entries(MENTOR_MAP)) {
  const [language, region] = key.split("|");
  for (const mentor of mentors) {
    VALID_COMBOS.push({ language, region, mentorName: mentor });
  }
}

// Generate unique test user data
function generateUser(index) {
  const combo = VALID_COMBOS[index % VALID_COMBOS.length];
  const timestamp = Date.now();
  return {
    fullName: `StressTest User ${index + 1}`,
    email: `stresstest_${index + 1}_${timestamp}@test-sem12026.example.com`,
    language: combo.language,
    region: combo.region,
    mentorName: combo.mentorName,
  };
}

// Counters
const stats = {
  ok: 0,
  duplicate: 0,
  full: 0,
  error: 0,
  networkError: 0,
  emailCheckFail: 0,
  mentorFetchFail: 0,
  totalTime: 0,
  responseTimes: [],
  perMentor: {},
  errors: [],
};

async function simulateUser(index) {
  const user = generateUser(index);
  const userLabel = `User ${index + 1} (${user.language}/${user.region}/${user.mentorName})`;
  const startTime = performance.now();

  try {
    // Step 1: Check email availability
    const emailCheckRes = await fetch(
      `${BASE_URL}/api/check-email?email=${encodeURIComponent(user.email)}`,
      { signal: AbortSignal.timeout(15000) }
    );
    if (!emailCheckRes.ok) {
      stats.emailCheckFail++;
    }

    // Step 2: Fetch mentor slot counts
    const mentorsRes = await fetch(`${BASE_URL}/api/mentors`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!mentorsRes.ok) {
      stats.mentorFetchFail++;
    }

    // Step 3: Submit selection
    const submitRes = await fetch(`${BASE_URL}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
      signal: AbortSignal.timeout(30000),
    });

    const elapsed = performance.now() - startTime;
    stats.responseTimes.push(elapsed);

    const result = await submitRes.json();

    // Track per-mentor stats
    if (!stats.perMentor[user.mentorName]) {
      stats.perMentor[user.mentorName] = { ok: 0, full: 0, error: 0 };
    }

    switch (result.status) {
      case "ok":
        stats.ok++;
        stats.perMentor[user.mentorName].ok++;
        break;
      case "duplicate":
        stats.duplicate++;
        break;
      case "full":
        stats.full++;
        stats.perMentor[user.mentorName].full++;
        break;
      default:
        stats.error++;
        stats.perMentor[user.mentorName].error++;
        stats.errors.push({ user: userLabel, result, status: submitRes.status });
        break;
    }

    return { index, status: result.status, elapsed };
  } catch (err) {
    const elapsed = performance.now() - startTime;
    stats.responseTimes.push(elapsed);
    stats.networkError++;
    stats.errors.push({ user: userLabel, error: err.message });
    return { index, status: "network_error", elapsed };
  }
}

// Run with concurrency limit
async function runWithConcurrency(tasks, limit) {
  const results = [];
  let current = 0;

  async function runNext() {
    while (current < tasks.length) {
      const idx = current++;
      const result = await tasks[idx]();
      results.push(result);

      // Progress every 50 users
      if (results.length % 50 === 0) {
        console.log(
          `  Progress: ${results.length}/${TOTAL_USERS} | OK: ${stats.ok} | Full: ${stats.full} | Errors: ${stats.error + stats.networkError}`
        );
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, tasks.length) }, () => runNext());
  await Promise.all(workers);
  return results;
}

// Cleanup: delete test data via admin API
async function cleanupTestData() {
  console.log("\n🧹 Cleaning up test data...");

  // Fetch all selections
  const res = await fetch(`${BASE_URL}/api/selections`, {
    headers: { "x-admin-password": ADMIN_PASSWORD },
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    console.log("  Could not fetch selections for cleanup. You may need to clean up manually.");
    return;
  }

  const data = await res.json();
  const testEntries = data.filter(
    (s) => s.email && s.email.includes("@test-sem12026.example.com")
  );

  console.log(`  Found ${testEntries.length} test entries to delete.`);

  let deleted = 0;
  let failed = 0;
  for (const entry of testEntries) {
    try {
      const delRes = await fetch(`${BASE_URL}/api/selections`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": ADMIN_PASSWORD,
        },
        body: JSON.stringify({ email: entry.email }),
        signal: AbortSignal.timeout(15000),
      });
      if (delRes.ok) deleted++;
      else failed++;
    } catch {
      failed++;
    }
  }

  console.log(`  Deleted: ${deleted} | Failed: ${failed}`);
}

// Main
async function main() {
  console.log("=".repeat(60));
  console.log("  STRESS TEST: Mentor Selection App");
  console.log("=".repeat(60));
  console.log(`  Target:      ${BASE_URL}`);
  console.log(`  Users:       ${TOTAL_USERS}`);
  console.log(`  Concurrency: ${CONCURRENCY} parallel workers`);
  console.log(`  Combos:      ${VALID_COMBOS.length} language/region/mentor combos`);
  console.log("=".repeat(60));

  // Pre-flight: check the app is reachable
  console.log("\n1. Pre-flight check...");
  try {
    const healthRes = await fetch(`${BASE_URL}/api/mentors`, {
      signal: AbortSignal.timeout(10000),
    });
    if (healthRes.ok) {
      const mentorData = await healthRes.json();
      console.log(`  App is reachable. Mentor slots response has ${Object.keys(mentorData).length} entries.`);
    } else {
      console.log(`  Warning: /api/mentors returned status ${healthRes.status}`);
    }
  } catch (err) {
    console.error(`  FATAL: Cannot reach ${BASE_URL}. Error: ${err.message}`);
    process.exit(1);
  }

  // Run the stress test
  console.log(`\n2. Submitting ${TOTAL_USERS} users (${CONCURRENCY} at a time)...\n`);
  const overallStart = performance.now();

  const tasks = Array.from({ length: TOTAL_USERS }, (_, i) => () => simulateUser(i));
  await runWithConcurrency(tasks, CONCURRENCY);

  const overallElapsed = performance.now() - overallStart;

  // Report
  console.log("\n" + "=".repeat(60));
  console.log("  RESULTS");
  console.log("=".repeat(60));
  console.log(`  Total users:       ${TOTAL_USERS}`);
  console.log(`  Successful (ok):   ${stats.ok}`);
  console.log(`  Duplicate:         ${stats.duplicate}`);
  console.log(`  Mentor full:       ${stats.full}`);
  console.log(`  API errors:        ${stats.error}`);
  console.log(`  Network errors:    ${stats.networkError}`);
  console.log(`  Email check fails: ${stats.emailCheckFail}`);
  console.log(`  Mentor fetch fails:${stats.mentorFetchFail}`);
  console.log("=".repeat(60));

  // Timing
  const times = stats.responseTimes;
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const p50 = times[Math.floor(times.length * 0.5)];
  const p90 = times[Math.floor(times.length * 0.9)];
  const p99 = times[Math.floor(times.length * 0.99)];

  console.log("\n  Response Times (per user, 3 API calls):");
  console.log(`    Average: ${avg.toFixed(0)}ms`);
  console.log(`    P50:     ${p50.toFixed(0)}ms`);
  console.log(`    P90:     ${p90.toFixed(0)}ms`);
  console.log(`    P99:     ${p99.toFixed(0)}ms`);
  console.log(`    Min:     ${times[0].toFixed(0)}ms`);
  console.log(`    Max:     ${times[times.length - 1].toFixed(0)}ms`);
  console.log(`    Total:   ${(overallElapsed / 1000).toFixed(1)}s`);

  // Per-mentor breakdown
  console.log("\n  Per-Mentor Breakdown:");
  console.log("  " + "-".repeat(55));
  console.log(`  ${"Mentor".padEnd(30)} OK    Full  Error`);
  console.log("  " + "-".repeat(55));
  for (const [name, s] of Object.entries(stats.perMentor).sort((a, b) => b[1].ok - a[1].ok)) {
    console.log(
      `  ${name.padEnd(30)} ${String(s.ok).padStart(4)}  ${String(s.full).padStart(4)}  ${String(s.error).padStart(4)}`
    );
  }

  // Show first few errors if any
  if (stats.errors.length > 0) {
    console.log(`\n  First 10 errors:`);
    for (const e of stats.errors.slice(0, 10)) {
      console.log(`    ${e.user}: ${JSON.stringify(e.result || e.error)}`);
    }
  }

  // Throughput
  const throughput = TOTAL_USERS / (overallElapsed / 1000);
  console.log(`\n  Throughput: ${throughput.toFixed(1)} users/sec`);

  // Pass/fail summary
  const successRate = ((stats.ok + stats.full) / TOTAL_USERS * 100).toFixed(1);
  const errorRate = ((stats.error + stats.networkError) / TOTAL_USERS * 100).toFixed(1);
  console.log(`\n  Success rate (ok + full handled): ${successRate}%`);
  console.log(`  Error rate: ${errorRate}%`);

  console.log("\n" + "=".repeat(60));

  // Ask about cleanup
  if (stats.ok > 0) {
    console.log("\n3. Cleanup phase...");
    await cleanupTestData();
  }

  console.log("\nDone!");
}

main().catch(console.error);
