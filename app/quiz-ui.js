"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { QUESTIONS } from "./questions";

async function updateState(patch) {
  const response = await fetch("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return response.json();
}
function useQuizState() {
  const [state, setState] = useState(null);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        if (active) setState(await response.json());
      } catch {}
    };
    refresh();
    const timer = setInterval(refresh, 700);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  return state;
}

export function PlayerView() {
  const state = useQuizState();
  if (!state)
    return (
      <Shell mode="player">
        <Loading />
      </Shell>
    );
  if (state.error) return (<Shell mode="player"><SetupError message={state.error} /></Shell>);
  if (state.screen === "teams")
    return (
      <Shell mode="player">
        <TeamPicker
          teams={state.teams}
          onChoose={async (index) => {
            if (state.teams[index].completed) return;
            const teams = state.teams.map((team, teamIndex) =>
              teamIndex === index ? { ...team, score: 0 } : team,
            );
            await updateState({
              teams,
              screen: "quiz",
              activeTeam: index,
              questionIndex: index * 10,
              startedAt: Date.now(),
              finished: false,
            });
          }}
        />
      </Shell>
    );
  if (state.screen === "leaderboard")
    return (
      <Shell mode="player">
        <Leaderboard state={state} />
      </Shell>
    );
  return (
    <Shell mode="player">
      <PlayerQuestion state={state} question={QUESTIONS[state.questionIndex]} />
    </Shell>
  );
}
export function AdminView() {
  const state = useQuizState();
  if (!state)
    return (
      <Shell mode="admin">
        <Loading />
      </Shell>
    );
  if (state.error) return (<Shell mode="admin"><SetupError message={state.error} /></Shell>);
  if (state.screen === "teams")
    return (
      <Shell mode="admin">
        <AdminWaiting teams={state.teams} />
      </Shell>
    );
  if (state.screen === "leaderboard")
    return (
      <Shell mode="admin">
        <Leaderboard state={state} admin />
      </Shell>
    );
  return (
    <Shell mode="admin">
      <AdminQuestion state={state} question={QUESTIONS[state.questionIndex]} />
    </Shell>
  );
}

function SetupError({ message }) { return <div className="center-page"><div className="eyebrow">PERLU KONFIGURASI</div><h1>Hubungkan <span className="gradient-text">Supabase</span></h1><p className="lead">{message}</p><p className="lead">Ikuti langkah setup di README.md, lalu refresh halaman ini.</p></div>; }
function Shell({ children, mode }) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">✦</span>
          <span>
            QUIZ <b>Dadakan</b>
          </span>
        </div>
        <div className="top-actions">
          <Link className="ghost-button" href={mode === "admin" ? "/tts/admin" : "/tts"}>TTS Rebutan</Link>
          <span className="live-dot">● Live session</span>
          <span className="admin-label">
            {mode === "admin" ? "Controller" : "Player"}
          </span>
        </div>
      </header>
      <section className="page-content">{children}</section>
    </main>
  );
}
function Loading() {
  return (
    <div className="center-page">
      <div className="eyebrow">MEMUAT SESI</div>
      <h1>Menyiapkan quiz...</h1>
    </div>
  );
}
function TeamPicker({ teams, onChoose }) {
  return (
    <div className="center-page">
      <div className="eyebrow">01 / PILIH KELOMPOK</div>
      <h1>
        Siapa yang <span className="gradient-text">bermain</span>
        <br />
        lebih dulu?
      </h1>
      <p className="lead">
        Pilih kartu kelompok untuk memulai quiz. Setiap kelompok mendapatkan 10
        soal medium sampai sulit.
      </p>
      <div className="team-grid">
        {teams.map((team, index) => (
          <button
            className={`team-card ${team.completed ? "team-completed" : ""}`}
            key={team.name}
            onClick={() => onChoose(index)}
            disabled={team.completed}
          >
            <span className="team-number">0{index + 1}</span>
            <span className="team-icon" style={{ background: team.color }}>
              ✦
            </span>
            <span className="team-name">{team.name}</span>
            <span className="team-cta">
              {team.completed ? "Sudah selesai ✓" : "Mulai / reset"}{" "}
              <b>{team.completed ? "" : "→"}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="rule-note">
        <span>⏱</span>
        <span>
          <b>Aturan main</b>
          <br />
          10 detik per soal · 40 pertanyaan · +1 poin untuk jawaban benar
        </span>
      </div>
    </div>
  );
}
function Progress({ index }) {
  return (
    <>
      <div className="quiz-meta">
        <span className="pill">
          SOAL {String((index % 10) + 1).padStart(2, "0")} / 10
        </span>
        <span className="category">{QUESTIONS[index].category}</span>
      </div>
      <div className="progress-track">
        <span style={{ width: `${((index % 10) + 1) * 10}%` }} />
      </div>
    </>
  );
}
function PlayerQuestion({ state, question }) {
  const [timeLeft, setTimeLeft] = useState(10);
  useEffect(() => {
    const timer = setInterval(
      () =>
        setTimeLeft(
          Math.max(0, 10 - Math.floor((Date.now() - state.startedAt) / 1000)),
        ),
      250,
    );
    return () => clearInterval(timer);
  }, [state.startedAt]);
  return (
    <div className="player-only">
      <Progress index={state.questionIndex} />
      <div className="clue-card">
        <div className="clue-label">TEBAK DARI CLUE</div>
        <div className="emoji-clue">{question.clue}</div>
        <h2>{question.hint}</h2>
        <p>Jawab dengan cepat dan tepat!</p>
      </div>
      <div className="timer">
        <span className="timer-ring">{timeLeft}</span>
        <div>
          <b>Waktu tersisa</b>
          <small>detik</small>
        </div>
        <span className="player-team">
          {state.teams[state.activeTeam]?.name}
        </span>
      </div>
    </div>
  );
}
function AdminWaiting({ teams }) {
  return (
    <div className="center-page">
      <div className="eyebrow">02 / CONTROLLER</div>
      <h1>
        Pilih <span className="gradient-text">kelompok</span>
      </h1>
      <p className="lead">
        Controller dapat memilih kelompok langsung. Setelah dipilih, quiz akan
        dimulai di layar pemain.
      </p>
      <div className="team-grid">
        {teams.map((team, index) => (
          <button
            className="team-card"
            key={team.name}
            onClick={async () => {
              if (team.completed) return;
              const nextTeams = teams.map((item, teamIndex) =>
                teamIndex === index ? { ...item, score: 0 } : item,
              );
              await updateState({
                teams: nextTeams,
                screen: "quiz",
                activeTeam: index,
                questionIndex: index * 10,
                startedAt: Date.now(),
                finished: false,
              });
            }}
          >
            <span className="team-number">0{index + 1}</span>
            <span className="team-icon" style={{ background: team.color }}>
              ✦
            </span>
            <span className="team-name">{team.name}</span>
            <span className="team-cta">
              Mulai quiz <b>→</b>
            </span>
          </button>
        ))}
      </div>
      <div className="admin-hint">
        URL pemain: <b>/</b>
        <br />
        URL controller: <b>/admin</b>
      </div>
    </div>
  );
}
function AdminQuestion({ state, question }) {
  const [loading, setLoading] = useState(false);
  const activeTeam = state.teams[state.activeTeam];
  const next = async (correct) => {
    if (loading) return;
    setLoading(true);
    const lastInTeam = state.questionIndex % 10 === 9;
    const teams = state.teams.map((team, index) =>
      index === state.activeTeam
        ? {
            ...team,
            score: correct ? team.score + 1 : team.score,
            completed: lastInTeam ? true : team.completed,
          }
        : team,
    );
    await updateState({
      teams,
      questionIndex: lastInTeam ? state.questionIndex : state.questionIndex + 1,
      startedAt: Date.now(),
      screen: lastInTeam ? "leaderboard" : "quiz",
      finished: state.questionIndex === 39,
    });
    setLoading(false);
  };
  return (
    <div className="quiz-layout">
      <div className="quiz-main">
        <Progress index={state.questionIndex} />
        <div className="clue-card">
          <div className="clue-label">SOAL UNTUK PEMAIN</div>
          <div className="emoji-clue">{question.clue}</div>
          <h2>{question.hint}</h2>
          <p>Pemain sedang menjawab...</p>
        </div>
      </div>
      <aside className="controller">
        <div className="controller-head">
          <span className="eyebrow">02 / CONTROLLER</span>
          <span className="live-badge">● LIVE</span>
        </div>
        <h3>Jawaban & kontrol</h3>
        <div className="answer-box">
          <span>JAWABAN BENAR</span>
          <strong>{question.answer}</strong>
        </div>
        <div className="current-team">
          <span
            className="mini-avatar"
            style={{ background: activeTeam.color }}
          >
            {activeTeam.name.slice(-1)}
          </span>
          <div>
            <small>Giliran kelompok</small>
            <b>{activeTeam.name}</b>
          </div>
        </div>
        <div className="decision-buttons">
          <button className="correct" onClick={() => next(true)}>
            ✓ Benar <small>+1 poin</small>
          </button>
          <button className="wrong" onClick={() => next(false)}>
            × Gagal <small>lanjut soal</small>
          </button>
        </div>
        <button
          className="side-link"
          onClick={() => updateState({ screen: "leaderboard" })}
        >
          Lihat leaderboard <span>↗</span>
        </button>
      </aside>
    </div>
  );
}
function Leaderboard({ state, admin }) {
  const teams = [...state.teams].sort((a, b) => b.score - a.score);
  return (
    <div className="leader-page">
      <div className="leader-heading">
        <div>
          <div className="eyebrow">03 / LEADERBOARD</div>
          <h1>
            Papan <span className="gradient-text">kemenangan</span>
          </h1>
          <p className="lead">
            Tim dengan jawaban benar terbanyak berada di posisi teratas.
          </p>
        </div>
        {admin && (
          <div className="leader-actions">
            <button
              className="ghost-button"
              onClick={() =>
                updateState({
                  screen: "teams",
                  activeTeam: null,
                  questionIndex: 0,
                })
              }
            >
              Kelompok berikutnya
            </button>
            <button
              className="primary-button"
              onClick={() =>
                updateState({
                  screen: "teams",
                  teams: state.teams.map((team) => ({
                    ...team,
                    score: 0,
                    completed: false,
                  })),
                  activeTeam: null,
                  questionIndex: 0,
                })
              }
            >
              Mulai ulang
            </button>
          </div>
        )}
      </div>
      <div className="podium">
        {teams.slice(0, 3).map((team, index) => (
          <div className={`podium-card rank-${index + 1}`} key={team.name}>
            <div className="rank">{index === 0 ? "🏆" : `0${index + 1}`}</div>
            <span className="podium-avatar" style={{ background: team.color }}>
              {team.name.slice(-1)}
            </span>
            <b>{team.name}</b>
            <strong>
              {team.score}
              <small> poin</small>
            </strong>
            <span className="correct-label">{team.score} jawaban benar</span>
          </div>
        ))}
      </div>
      <div className="ranking-list">
        {teams.map((team, index) => (
          <div className="ranking-row" key={team.name}>
            <span className="row-rank">0{index + 1}</span>
            <span className="row-avatar" style={{ background: team.color }}>
              {team.name.slice(-1)}
            </span>
            <b>{team.name}</b>
            <span className="row-bar">
              <i
                style={{
                  width: `${Math.min(team.score * 3, 100)}%`,
                  background: team.color,
                }}
              />
            </span>
            <strong>
              {team.score} <small>poin</small>
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}



