import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("number")?.replace(/\D/g, "");

  if (!raw || raw.length < 10) {
    return NextResponse.json({ error: "Ogiltigt org.nummer" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("org_registry")
    .select("*")
    .eq("org_number", raw)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Företag hittades inte" }, { status: 404 });
  }

  return NextResponse.json({
    orgNumber: data.org_number,
    name: data.name,
    industry: data.industry,
    employees: data.employees,
  });
}
