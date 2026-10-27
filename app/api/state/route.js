import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRequest(path, options = {}) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_SECRET_KEY." },
      { status: 503 },
    );
  }

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: config.key,
      ...(config.key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${config.key}` }),
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("Supabase quiz state request failed:", response.status, detail);
    return NextResponse.json({ error: "Tidak dapat mengakses penyimpanan quiz." }, { status: 502 });
  }

  return response;
}

export async function GET() {
  const response = await supabaseRequest("quiz_state?select=state&id=eq.1");
  if (response instanceof NextResponse) return response;

  const rows = await response.json();
  if (!rows.length) {
    return NextResponse.json(
      { error: "Data awal quiz belum tersedia. Jalankan SQL dari supabase/schema.sql." },
      { status: 503 },
    );
  }

  return NextResponse.json(rows[0].state, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  let patch;
  try {
    patch = await request.json();
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new Error("Invalid patch");
  } catch {
    return NextResponse.json({ error: "Format perubahan state tidak valid." }, { status: 400 });
  }

  const response = await supabaseRequest("rpc/update_quiz_state", {
    method: "POST",
    body: JSON.stringify({ p_patch: patch }),
  });
  if (response instanceof NextResponse) return response;
  return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
}

