import { createClient } from "@supabase/supabase-js";
import { clues } from "../../tts/puzzle";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function newRound() {
  return {
    selected: clues.findIndex(clue => clue.direction === "Mendatar"),
    turn: 0, stealer: null, openSteal: false, solved: {},
    draft: "", reviewing: false, notice: "", presentation: "idle", result: null,
  };
}

function reply(game, status = 200) {
  return Response.json(game, { status, headers: { "Cache-Control": "no-store" } });
}

function database() {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return createClient(process.env.SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function unavailable(error) {
  const missing = ["PGRST205", "42P01", "PGRST116"].includes(error?.code);
  return reply({ error: missing
    ? "Jalankan supabase/tts.sql di SQL Editor proyek Supabase Anda."
    : "Gagal menghubungi Supabase. Periksa koneksi, SUPABASE_URL, dan key di server." }, 503);
}

async function readGame(db) {
  const { data, error } = await db.from("tts_state").select("state, revision").eq("id", 1).single();
  if (error) throw error;
  return { presentation: "idle", result: null, ...data.state, revision: data.revision };
}

export async function GET(request) {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey?.startsWith("sb_publishable_")) {
    return reply({ error: "Isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY di server untuk mengaktifkan Realtime." }, 503);
  }
  if (new URL(request.url).searchParams.has("config")) return reply({ url, publishableKey });
  try { return reply(await readGame(database())); } catch (error) { return unavailable(error); }
}

function advance(game) {
  return { ...game, turn: (game.turn + 1) % 4, stealer: null, openSteal: false, draft: "", reviewing: false };
}

function miss(game, passed) {
  if (game.stealer !== null) {
    return { ...advance(game), notice: "Kesempatan rebutan selesai. Soal ini masih terbuka." };
  }
  return { ...game, openSteal: true, draft: "", reviewing: false,
    notice: passed ? "Giliran dilepas. Siapa yang mau merebut?" : "Belum tepat. Tim lain boleh merebut!" };
}

function transition(game, action) {
  if (action.type === "restart") return newRound();
  if (action.type === "closeResult" && game.presentation === "result") {
    return { ...game, presentation: game.openSteal ? "steal" : "idle", result: null };
  }
  if (Object.keys(game.solved).length === clues.length) {
    return null;
  }
  if (action.type === "team" && game.presentation === "idle" && !game.openSteal && Number.isInteger(action.team) && action.team >= 0 && action.team < 4) {
    return { ...game, turn: action.team, stealer: null, draft: "", notice: "" };
  }
  if (action.type === "pick" && game.presentation === "idle" && !game.openSteal && Number.isInteger(action.index) && clues[action.index] && !(clues[action.index].answer in game.solved)) {
    return { ...game, selected: action.index, draft: "", notice: "", presentation: "confirm" };
  }
  if (action.type === "confirm" && game.presentation === "confirm") {
    return { ...game, presentation: "question" };
  }
  if (action.type === "cancel" && game.presentation === "confirm") {
    return { ...game, presentation: "idle" };
  }
  if (game.presentation === "confirm" || game.presentation === "idle" || game.presentation === "result") return null;
  if (game.openSteal) {
    if (action.type === "skipSteal") return { ...advance(game), presentation: "idle", notice: "Soal ini bisa dipilih lagi." };
    if (action.type === "steal" && Number.isInteger(action.team) && action.team >= 0 && action.team < 4 && action.team !== game.turn) {
      return { ...game, stealer: action.team, openSteal: false, notice: "", presentation: "question" };
    }
    return null;
  }
  if (game.reviewing) {
    if (action.type === "edit") return { ...game, reviewing: false };
    if (action.type !== "check") return null;
    const answer = clues[game.selected].answer;
    if (game.draft.replace(/\s/g, "").toUpperCase() !== answer) {
      return { ...miss(game, false), presentation: "result", result: { correct: false, clue: game.selected, draft: game.draft } };
    }
    const team = game.stealer ?? game.turn;
    const solved = { ...game.solved, [answer]: team };
    const next = clues.findIndex(clue => !(clue.answer in solved));
    return { ...advance(game), solved, selected: next < 0 ? game.selected : next, presentation: "result", result: { correct: true, clue: game.selected, draft: game.draft },
      notice: `${answer} benar! Tim ${team + 1} mendapat 1 poin.` };
  }
  switch (action.type) {
    case "draft":
      if (typeof action.text !== "string" || action.text.length > 48) return null;
      return { ...game, draft: action.text };
    case "review":
      return game.draft.trim() ? { ...game, reviewing: true } : null;
    case "pass":
      return { ...miss(game, true), presentation: "result", result: { correct: false, clue: game.selected, draft: "" } };
    default:
      return null;
  }
}

export async function POST(request) {
  let action;
  try { action = await request.json(); } catch { return reply({ error: "Perintah tidak valid." }, 400); }
  try { return await applyAction(database(), action); } catch (error) { return unavailable(error); }
}

async function applyAction(db, action) {
  const game = await readGame(db);
  if (action?.revision !== game.revision) return reply(game, 409);
  const next = transition(game, action);
  if (!next) return reply(game, 422);
  const revision = game.revision + 1;
  delete next.revision;
  const { data, error } = await db.from("tts_state")
    .update({ state: next, revision }).eq("id", 1).eq("revision", game.revision)
    .select("revision").maybeSingle();
  if (error) throw error;
  if (!data) return reply(await readGame(db), 409);
  return reply({ ...next, revision });
}
