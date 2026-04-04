import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ exists: false });
  }

  const supabase = getSupabase();
  const { data } = await supabase
    .from("selections")
    .select("*")
    .eq("email", email)
    .limit(1);

  if (data && data.length > 0) {
    return NextResponse.json({
      exists: true,
      selection: {
        mentorName: data[0].mentor_name,
        region: data[0].region,
        language: data[0].language,
      },
    });
  }

  return NextResponse.json({ exists: false });
}
