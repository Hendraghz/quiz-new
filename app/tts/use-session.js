"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

async function read(path, signal) {
  const response = await fetch(path, { cache: "no-store", signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Gagal memuat sesi Supabase.");
  return data;
}

export function useSession(admin) {
  const [game, setGame] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editorVersion, resetEditor] = useState(0);
  const current = useRef(null);
  const queue = useRef(Promise.resolve());
  const generation = useRef(0);
  const pending = useRef(0);
  const queuedDraft = useRef(null);

  useEffect(() => {
    let stopped = false;
    let client, channel;
    const controller = new AbortController();
    const accept = snapshot => {
      if (!stopped && (!current.current || snapshot.revision >= current.current.revision)) {
        current.current = snapshot;
        setGame(snapshot);
      }
    };
    async function connect() {
      const snapshot = await read("/api/tts", controller.signal);
      if (stopped) return;
      accept(snapshot);
      if (admin) return;
      const config = await read("/api/tts?config", controller.signal);
      if (stopped) return;
      client = createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      channel = client.channel("tts-papan")
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "tts_state", filter: "id=eq.1" }, ({ new: row }) => {
          accept({ ...row.state, revision: row.revision });
        }).subscribe(async status => {
          if (stopped) return;
          if (status === "SUBSCRIBED") {
            // Ambil perubahan yang terjadi sebelum tersambung atau saat koneksi terputus.
            try {
              accept(await read("/api/tts", controller.signal));
              if (!stopped) setError("");
            } catch (err) { if (!stopped) setError(err.message); }
          } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
            setError("Realtime terputus. Periksa koneksi dan publikasi tabel tts_state.");
          }
        });
    }
    connect().catch(err => { if (!stopped) setError(err.message); });
    return () => {
      stopped = true;
      controller.abort();
      if (channel) void client.removeChannel(channel);
    };
  }, [admin]);

  function send(action) {
    if (!admin || !current.current) return;
    const batch = generation.current;
    // Gabungkan ketikan yang masih antre, tanpa melompati langkah tinjau atau periksa.
    if (action.type === "draft" && queuedDraft.current) {
      queuedDraft.current.text = action.text;
      return;
    }
    queuedDraft.current = action.type === "draft" ? action : null;
    pending.current++;
    if (action.type !== "draft") setBusy(true);
    queue.current = queue.current.then(async () => {
      if (queuedDraft.current === action) queuedDraft.current = null;
      if (generation.current !== batch) return;
      try {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...action, revision: current.current.revision }),
        });
        if (!response.ok && response.status !== 409 && response.status !== 422) throw new Error();
        const snapshot = await response.json();
        current.current = snapshot;
        setGame(snapshot);
        if (!response.ok) {
          generation.current++;
          resetEditor(version => version + 1);
          setError("Sesi sudah berubah. Periksa kembali ejaan dan giliran.");
        } else {
          setError("");
        }
      } catch {
        generation.current++;
        resetEditor(version => version + 1);
        setError("Perubahan belum terkonfirmasi. Muat ulang untuk menyambung kembali.");
      }
    }).finally(() => {
      if (--pending.current === 0) setBusy(false);
    });
  }

  return { game, send, busy, error, editorVersion };
}
