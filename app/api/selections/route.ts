import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

function isAuthorized(req: Request): boolean {
  const password = req.headers.get("x-admin-password");
  return password === (process.env.ADMIN_PASSWORD || "sem12026admin");
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("selections")
    .select("full_name, email, region, language, mentor_name, created_at")
    .order("created_at");

  if (error) {
    return NextResponse.json({ error: "Failed to fetch." }, { status: 500 });
  }

  return NextResponse.json(data || []);
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email } = await req.json();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required." }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data } = await supabase
    .from("selections")
    .delete()
    .eq("email", email.trim().toLowerCase())
    .select();

  return NextResponse.json({ deleted: (data?.length || 0) > 0 });
}
