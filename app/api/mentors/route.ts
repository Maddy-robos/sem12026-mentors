import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("selections").select("mentor_name");

  if (error) {
    return NextResponse.json({}, { status: 500 });
  }

  const counts: Record<string, number> = {};
  for (const row of data || []) {
    counts[row.mentor_name] = (counts[row.mentor_name] || 0) + 1;
  }

  return NextResponse.json(counts);
}
