"use client";

import Link from "next/link";
import { useState } from "react";
import { board, clues, columns } from "./puzzle";
import { useSession } from "./use-session";
import styles from "./tts.module.css";

const teams = ["Tim 1", "Tim 2", "Tim 3", "Tim 4"];
const directions = ["Mendatar", "Menurun"];

function AnswerEditor({ game, team, send, busy }) {
  const [value, setValue] = useState(game.draft);
  return <form onSubmit={event => {
    event.preventDefault();
    if (!busy && value.trim()) send({ type: "review" });
  }}>
    <label htmlFor="tts-answer">Jawaban {team}</label>
    <input id="tts-answer" value={value} onChange={event => {
      setValue(event.target.value);
      send({ type: "draft", text: event.target.value });
    }} maxLength={48} disabled={busy} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
    <button className={styles.primary} disabled={busy || !value.trim()}>Tinjau ejaan</button>
    <button className={styles.pass} type="button" disabled={busy} onClick={() => send({ type: "pass" })}>Lewati giliran</button>
  </form>;
}

function PlayerModal({ game, selected }) {
  const { presentation, result, draft, turn, stealer, reviewing } = game;
  if (!presentation || presentation === "idle" || presentation === "confirm" || presentation === "steal") return null;
  const clue = result ? clues[result.clue] : selected;
  const team = teams[stealer ?? turn];
  return <div className={styles.modalBackdrop}><section className={styles.modal} role="dialog" aria-modal="true" aria-label="Soal TTS">
    {presentation === "result" ? <>
      <span className={styles.modalEyebrow}>Hasil jawaban</span>
      <h2 className={result?.correct ? styles.correct : styles.incorrect}>{result?.correct ? "Benar!" : "Belum tepat"}</h2>
      <p>{clue.number} {clue.direction} · {clue.prompt}</p>
      {result?.draft && <strong className={styles.modalAnswer}>{result.draft.toUpperCase()}</strong>}
      <p>{game.notice}</p>
    </> : <>
      <span className={styles.modalEyebrow}>{team} menjawab · {clue.number} {clue.direction}</span>
      <h2>{clue.prompt}</h2>
      <p>{clue.theme} · {clue.answer.length} huruf</p>
      <div className={styles.modalDraft}><span>{reviewing ? "Ejaan sedang diperiksa" : "Jawaban dari admin"}</span>
        <strong>{draft ? draft.toUpperCase() : "Menunggu jawaban…"}</strong>
      </div>
    </>}
  </section></div>;
}

export default function Crossword({ admin = false }) {
  const { game, send, busy, error, editorVersion } = useSession(admin);
  const header = <>
    <nav><Link href="/">← Quiz Dadakan</Link>
      <Link href={admin ? "/tts" : "/tts/admin"}>{admin ? "Layar pemain" : "Kontrol admin"}</Link>
    </nav>
    <header className={styles.header}>
      <h1>TTS <em>Rebutan</em></h1>
      <p>{admin ? "Kontrol admin" : "Indonesia & Dunia"} <span>·</span> 12 soal</p>
    </header>
  </>;
  function restart() {
    if (window.confirm("Reset TTS dari awal? Semua jawaban dan poin tim akan dihapus.")) {
      send({ type: "restart" });
    }
  }
  if (!game) return <main className={styles.page}>{header}<p role="status">{error || "Menghubungkan papan…"}</p></main>;
  const { turn, stealer, openSteal, solved, draft, reviewing, notice } = game;
  const selected = clues[game.selected];
  const active = stealer ?? turn;
  const total = Object.keys(solved).length;
  const finished = total === clues.length;
  const scores = teams.map((_, i) => Object.values(solved).filter(owner => owner === i).length);
  const winners = teams.filter((_, i) => scores[i] === Math.max(...scores));
  const presentation = game.presentation ?? "idle";
  const locked = !admin || busy || openSteal || stealer !== null || reviewing || presentation !== "idle";
  const letters = draft.toUpperCase().replace(/\s/g, "");
  function pick(clue) {
    send({ type: "pick", index: clues.indexOf(clue) });
  }

  return (
    <main className={`${styles.page} ${admin ? styles.admin : styles.player}`}>
      {header}
      {error && <p role="alert">{error}</p>}
      <section className={styles.example} aria-label="Contoh cara menjawab TTS">
        <div><strong>Contoh cara menjawab</strong><p>Petunjuk: “Ibu kota Indonesia” (7 huruf) → <b>JAKARTA</b>. Huruf jawaban masuk ke kotak sesuai arah mendatar atau menurun.</p></div>
        {admin && <button className={styles.reset} type="button" disabled={busy} onClick={restart}>Reset TTS</button>}
      </section>
      <div className={styles.scores} aria-label="Skor tim">
        {teams.map((team, i) => admin && !finished ? <button type="button" key={team} className={!openSteal && active === i ? styles.activeTeam : ""}
          disabled={busy || presentation !== "idle" || openSteal} aria-pressed={turn === i} onClick={() => send({ type: "team", team: i })}>
          <span>{team}</span><b>{scores[i]} <small>poin</small></b>
        </button> : <div key={team} className={styles.scoreCard}><span>{team}</span><b>{scores[i]} <small>poin</small></b></div>)}
      </div>
      <div className={styles.layout}>
        <section className={styles.sheet}>
          <div className={styles.boardTitle}><h2>Papan silang</h2><span>{total} / {clues.length} terisi</span></div>
          <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {board.map((cell, i) => {
              if (!cell.entries.length) return <div key={i} aria-hidden="true" />;
              const filled = cell.entries.find(clue => clue.answer in solved);
              const confirmed = filled?.answer[filled.cells.indexOf(i)];
              const preview = letters[selected.cells.indexOf(i)];
              const letter = preview || confirmed;
              const options = cell.entries.filter(clue => !(clue.answer in solved));
              const target = options.find(clue => clue !== selected) ?? options[0];
              return <button key={i} type="button" disabled={locked || !target}
                className={`${styles.cell} ${selected.cells.includes(i) && !finished ? styles.highlight : ""} ${preview ? styles.pencil : ""}`}
                aria-label={cell.entries.map(clue => `${clue.number} ${clue.direction}`).join(" / ") + (letter ? `, huruf ${letter}` : "")}
                onClick={() => pick(target)}>
                <small>{cell.number}</small>{letter}
              </button>;
            })}
          </div>
          {admin && <p className={styles.help}>Pilih kotak atau nomor soal. Klik persilangan lagi untuk berganti arah.</p>}
        </section>
        {admin && <section className={styles.panel}>
          {presentation === "result" ? <>
            <div className={styles.kicker}>Hasil jawaban</div>
            <h2 className={game.result?.correct ? styles.correct : styles.incorrect}>{game.result?.correct ? "Benar!" : "Belum tepat"}</h2>
            <p>{notice}</p>
            <button className={styles.primary} disabled={busy} onClick={() => send({ type: "closeResult" })}>Lanjut</button>
          </> : finished ? <>
            <div className={styles.kicker}>Ronde selesai</div>
            <h2>{winners.join(" & ")} {winners.length === 1 ? "menang!" : "seri!"}</h2>
            <p>Skor tertinggi {Math.max(...scores)} poin.</p>
            {admin && <button className={styles.primary} disabled={busy} onClick={restart}>Main lagi</button>}
          </> : presentation === "confirm" ? <>
            <div className={styles.kicker}>Konfirmasi pilihan</div>
            <h2>{teams[turn]} · {selected.number} {selected.direction}</h2>
            <p className={styles.prompt}>Tampilkan pertanyaan ini ke layar pemain?</p>
            <button className={styles.primary} disabled={busy} onClick={() => send({ type: "confirm" })}>Ya, tampilkan soal</button>
            <button className={styles.pass} disabled={busy} onClick={() => send({ type: "cancel" })}>Batal</button>
          </> : presentation === "steal" ? <>
            <div className={styles.kicker}>Kesempatan rebutan</div>
            <h2>Tim lain boleh merebut</h2>
            <div className={styles.steal}>
              {teams.map((team, i) => i !== turn && <button key={team} disabled={busy} onClick={() => send({ type: "steal", team: i })}>{team} rebut</button>)}
              <button disabled={busy} onClick={() => send({ type: "skipSteal" })}>Lewati rebutan</button>
            </div>
          </> : presentation === "idle" ? <>
            <div className={styles.kicker}>Pilih tim dan nomor</div>
            <h2>{teams[turn]} siap bermain</h2>
            <p className={styles.prompt}>Pilih nomor di papan atau daftar soal untuk menampilkan pertanyaan.</p>
          </> : <>
            <div className={styles.kicker}>{openSteal ? "Kesempatan rebutan" : stealer !== null ? `Rebutan · ${teams[active]}` : `Giliran ${teams[turn]}`}</div>
            <h2>{selected.number} {selected.direction} {selected.direction === "Mendatar" ? "→" : "↓"}</h2>
            <p className={styles.meta}>{selected.theme} · {selected.answer.length} huruf</p>
            <p className={styles.prompt}>{selected.prompt}</p>
            {reviewing && <div className={styles.preview}>
              <span>{reviewing ? "Cek ejaan bersama" : `Draf jawaban ${teams[active]}`}</span>
              {draft ? <strong>{draft.toUpperCase()}</strong> : <p>Menunggu ketikan admin…</p>}
            </div>}
            {reviewing ? <>
              <button className={styles.primary} disabled={busy} onClick={() => send({type: "check"})}>Periksa jawaban</button>
              <button className={styles.pass} disabled={busy} onClick={() => send({type: "edit"})}>Ubah ejaan</button>
            </> : <AnswerEditor key={`${game.selected}-${turn}-${active}-${editorVersion}`} game={game} team={teams[active]} send={send} busy={busy} />}
          </>}
          <p className={styles.notice} role="status">{notice}</p>
        </section>}
      </div>
      {admin && !finished && <section className={styles.selector} aria-label="Pilih nomor soal">
        {directions.map(direction => <div key={direction}><h3>{direction} {direction === "Mendatar" ? "→" : "↓"}</h3>
          {clues.filter(clue => clue.direction === direction).map(clue =>
            <button key={clue.number} aria-label={`${clue.number} ${direction}`} aria-pressed={clue === selected}
              disabled={locked || clue.answer in solved} onClick={() => pick(clue)}>
              {clue.number}{clue.answer in solved && " ✓"}
            </button>)}
        </div>)}
      </section>}
      {!admin && <PlayerModal game={game} selected={selected} />}
    </main>
  );
}
