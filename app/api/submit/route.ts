import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { getMentorByName, getAvailableMentors } from "@/lib/mentors";

export async function POST(req: Request) {
  const body = await req.json();
  const { fullName, email, region, language, mentorName } = body;

  // Validate required fields
  if (!fullName?.trim()) {
    return NextResponse.json({ status: "error", message: "Full name is required." }, { status: 400 });
  }
  if (!email?.trim() || !email.includes("@")) {
    return NextResponse.json({ status: "error", message: "Valid email is required." }, { status: 400 });
  }
  if (!language || !region || !mentorName) {
    return NextResponse.json({ status: "error", message: "Language, region, and mentor are required." }, { status: 400 });
  }

  // Verify mentor is valid for this language+region (server-side check)
  const available = getAvailableMentors(language, region);
  const mentorData = available.find((m) => m.name === mentorName);
  if (!mentorData) {
    return NextResponse.json({ status: "error", message: "Invalid mentor for this language/region." }, { status: 400 });
  }

  // Get max_capacity from server-side data (never trust client)
  const mentor = getMentorByName(mentorName);
  if (!mentor) {
    return NextResponse.json({ status: "error", message: "Mentor not found." }, { status: 400 });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const supabase = getSupabase();

  // Check capacity
  const { count } = await supabase
    .from("selections")
    .select("id", { count: "exact", head: true })
    .eq("mentor_name", mentorName);

  if (count !== null && count >= mentor.maxCapacity) {
    return NextResponse.json({ status: "full" });
  }

  // Insert
  const { error } = await supabase.from("selections").insert({
    full_name: fullName.trim(),
    email: normalizedEmail,
    region,
    language,
    mentor_name: mentorName,
    created_at: new Date().toISOString(),
  });

  if (error) {
    if (error.message?.toLowerCase().includes("duplicate") || error.code === "23505") {
      return NextResponse.json({ status: "duplicate" });
    }
    return NextResponse.json({ status: "error", message: "Submission failed." }, { status: 500 });
  }

  return NextResponse.json({ status: "ok" });
}
