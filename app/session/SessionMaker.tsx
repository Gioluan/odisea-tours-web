"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { parseSession } from "@/lib/session-maker/schema";
import { stepCount } from "@/lib/session-maker/scene";
import { AGES, MAX_PLAYERS, MINUTES, MIN_PLAYERS, type Drill, type Session, type SessionRequest } from "@/lib/session-maker/types";
import { inkOn, NO_CLUB, readLogo, type Club } from "./club";
import { FieldView } from "./FieldView";
import css from "./session.module.css";

const IDEAS = ["dribbling past a defender", "passing under pressure", "finishing", "defending 1v1", "pressing after losing the ball", "playing out from the back"];
const STORE = "session-maker-v1";

type Saved = { club?: Club; session?: Session; request?: SessionRequest };
const load = (): Saved => { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { return {}; } };
const save = (patch: Saved) => { try { localStorage.setItem(STORE, JSON.stringify({ ...load(), ...patch })); } catch { /* private window or full storage */ } };
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Two teams lining up on the right side of the field; while a session is being made they jog in two rondos. */
function Bibs({ count, busy }: { count: number; busy: boolean }) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!busy || calm()) return;
    const id = setInterval(() => setTurn((t) => t + 1), 900);
    return () => { clearInterval(id); setTurn(0); };
  }, [busy]);
  return (
    <div className={css.bibs} aria-hidden>
      {Array.from({ length: MAX_PLAYERS }, (_, i) => {
        const team = i % 2, k = Math.floor(i / 2), inTeam = team ? Math.floor(count / 2) : Math.ceil(count / 2);
        const row = Math.floor(k / 5), inRow = Math.min(5, inTeam - row * 5);
        let x = 50 + ((k % 5) - (inRow - 1) / 2) * 17, y = team ? 62 + row * 12 : 38 - row * 12;
        const mrow = Math.floor(k / 8), mIn = Math.min(8, inTeam - mrow * 8);
        let mx = 50 + ((k % 8) - (mIn - 1) / 2) * 12, my = team ? 63 + mrow * 23 : 37 - mrow * 23;
        if (busy) {
          const a = ((k + turn * 0.5) / Math.max(1, inTeam)) * Math.PI * 2;
          x = 50 + Math.cos(a) * 30; y = (team ? 75 : 25) + Math.sin(a) * 17;
          mx = (team ? 74 : 26) + Math.cos(a) * 18; my = 50 + Math.sin(a) * 34;
        }
        return <span key={i} className={team ? css.bibDark : css.bibGold} style={{ "--x": `${x}%`, "--y": `${y}%`, "--mx": `${mx}%`, "--my": `${my}%`, opacity: i < count ? 1 : 0, transform: `translate(-50%,-50%) scale(${i < count ? 1 : 0.3})` } as React.CSSProperties}>{k + 1}</span>;
      })}
    </div>
  );
}

function DrillBlock({ drill, index, start }: { drill: Drill; index: number; start: number }) {
  const [time, setTime] = useState<number | undefined>();
  const raf = useRef(0);
  const steps = stepCount(drill.diagram);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    let t0 = 0;
    const tick = (now: number) => {
      t0 ||= now;
      const t = (now - t0) / 1300; // one step every 1.3 s, with a short pause at its end
      if (t >= steps + 0.8) return setTime(undefined);
      setTime(Math.min(steps, Math.floor(t) + Math.min(1, (t % 1) / 0.8)));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return (
    <article className={css.drill}>
      <header className={css.drillHead}>
        <h2>{index + 1}. {drill.name}</h2>
        <p>{drill.minutes} min <span>minute {start} to {start + drill.minutes}</span></p>
      </header>
      <figure className={css.field}>
        <FieldView diagram={drill.diagram} time={time} />
        <figcaption>
          <span>{drill.diagram.lengthYards} x {drill.diagram.widthYards} yards. {drill.diagram.caption}</span>
          {steps > 0 && <button type="button" onClick={play}><svg viewBox="0 0 10 10" aria-hidden><path d="M2 1L9 5L2 9Z" fill="currentColor" /></svg>{time === undefined ? "Play the move" : "Start again"}</button>}
        </figcaption>
      </figure>
      <div className={css.words}>
        <section><h3>Set up</h3><p>{drill.setup}</p></section>
        <section><h3>How it works</h3><ol>{drill.howItWorks.map((t, i) => <li key={i}>{t}</li>)}</ol></section>
        <section><h3>How to win</h3><p>{drill.scoring}</p></section>
        <section className={css.calls}><h3>Coach it</h3><ul>{drill.coachingPoints.map((t, i) => <li key={i}>{t}</li>)}</ul></section>
        <section><h3>Too hard?</h3><p>{drill.easier}</p></section>
        <section><h3>Too easy?</h3><p>{drill.harder}</p></section>
      </div>
    </article>
  );
}

const track = (name: string) => (window as { gtag?: (...a: unknown[]) => void }).gtag?.("event", name);

export function SessionMaker() {
  const [request, setRequest] = useState<SessionRequest>({ players: 16, age: "U13", minutes: 75, topic: "" });
  const [club, setClubState] = useState<Club>(NO_CLUB);
  const [session, setSession] = useState<Session | null>(null);
  const [made, setMade] = useState<SessionRequest>(request);
  const [last, setLast] = useState<Saved>({});
  const [progress, setProgress] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [pdfState, setPdfState] = useState<"" | "busy" | "failed">("");
  const [canShare, setCanShare] = useState(false);
  const topicRef = useRef<HTMLTextAreaElement>(null);
  const job = useRef<AbortController | null>(null);

  useEffect(() => {
    const s = load();
    if (s.club) setClubState({ ...NO_CLUB, ...s.club, date: "" });
    if (s.request) setRequest(s.request);
    setLast(s);
    try { setCanShare(!!navigator.canShare?.({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }) && matchMedia("(pointer: coarse)").matches); } catch { /* no sharing here */ }
    return () => job.current?.abort();
  }, []);

  const set = (patch: Partial<SessionRequest>) => setRequest((r) => ({ ...r, ...patch }));
  const setClub = (patch: Partial<Club>) => setClubState((c) => { const next = { ...c, ...patch }; save({ club: next }); return next; });
  const show = (s: Session, r: SessionRequest) => { setSession(s); setMade(r); setPdfState(""); window.scrollTo(0, 0); };

  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = { ...request, topic: request.topic.trim() };
    if (r.topic.length < 3) { setError("Tell us what you want to work on, or tap an idea."); topicRef.current?.focus(); return; }
    setError(""); setProgress([]);
    const ctl = (job.current = new AbortController());
    try {
      const res = await fetch("/api/session-maker", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r), signal: ctl.signal });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error || "");
      const reader = res.body.getReader(), dec = new TextDecoder();
      let text = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        setProgress([...text.matchAll(/"name"\s*:\s*"((?:[^"\\]|\\.)+)"/g)].map((m) => JSON.parse(`"${m[1]}"`)));
      }
      const s = parseSession(text);
      track("session_made"); save({ session: s, request: r }); setLast({ session: s, request: r });
      show(s, r);
    } catch (err) {
      if (ctl.signal.aborted) return;
      console.error(err);
      const said = err instanceof Error && /^(You've|We couldn't|Tell us|A lot of)/.test(err.message) ? err.message : "";
      setError(said || "We lost the connection before your session was ready. Please try again.");
    } finally {
      setProgress(null);
    }
  };

  const pdf = async (share: boolean) => {
    if (!session) return;
    setPdfState("busy");
    try {
      const { makePdf } = await import("./SessionPdf");
      const file = await makePdf(session, made, club);
      track(share ? "session_pdf_share" : "session_pdf_download");
      if (share) await navigator.share({ files: [file], title: session.title }).catch((e) => { if (e?.name !== "AbortError") throw e; });
      else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file); a.download = file.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      }
      setPdfState("");
    } catch (err) { console.error(err); setPdfState("failed"); }
  };

  const logo = async (file?: File) => {
    if (!file) return;
    try { const got = await readLogo(file); setError(""); setClub({ logo: got.logo, ...(got.color ? { color: got.color } : {}) }); }
    catch { setError("We couldn't read that picture. Try a PNG or JPG."); }
  };

  const starts = useMemo(() => { let c = 0; return session?.drills.map((d) => (c += d.minutes) - d.minutes) ?? []; }, [session]);

  if (session) {
    const total = session.drills.reduce((a, d) => a + d.minutes, 0);
    return (
      <div className={css.sheet} style={{ "--clubc": club.color, "--clubink": inkOn(club.color) } as React.CSSProperties}>
        <header className={css.band}>
          <div className={css.clubRow}>
            <label className={css.logo} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); logo(e.dataTransfer.files[0]); }}>
              <input type="file" accept="image/*" onChange={(e) => logo(e.target.files?.[0])} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {club.logo ? <img src={club.logo} alt="Your club logo. Tap to change it" /> : <span>Add your logo</span>}
            </label>
            <div className={css.clubText}>
              <input aria-label="Club or team name" placeholder="Club or team name" maxLength={50} value={club.name} onChange={(e) => setClub({ name: e.target.value })} />
              <input aria-label="Coach name" placeholder="Coach name" maxLength={40} value={club.coach} onChange={(e) => setClub({ coach: e.target.value })} />
              <input aria-label="Date" placeholder="Date" maxLength={30} value={club.date} onChange={(e) => setClub({ date: e.target.value })} />
            </div>
            <label className={css.color}><input type="color" value={club.color} onChange={(e) => setClub({ color: e.target.value })} /><span>Club color</span></label>
          </div>
          <h1>{session.title}</h1>
          <p className={css.goal}>{session.objective}</p>
          <p className={css.facts}>{made.players} players, {made.age === "adult" ? "adults" : made.age}, {total} minutes</p>
          {error && <p role="alert" className={css.bandError}>{error}</p>}
        </header>
        <nav className={css.bar} aria-label="Your session">
          <button type="button" className={css.red} disabled={pdfState === "busy"} onClick={() => pdf(false)}>{pdfState === "busy" ? "Making your PDF" : "Download PDF"}</button>
          {canShare && <button type="button" className={css.plain} disabled={pdfState === "busy"} onClick={() => pdf(true)}>Share</button>}
          <button type="button" className={css.plain} onClick={() => { setSession(null); setError(""); window.scrollTo(0, 0); }}>New session</button>
          {pdfState === "failed" && <span role="alert">The PDF didn&apos;t work. Please try again.</span>}
        </nav>
        <section className={css.bring}><h3>Bring</h3><p>{session.equipment.join(", ")}</p></section>
        {session.drills.map((d, i) => <DrillBlock key={i} drill={d} index={i} start={starts[i]} />)}
        <section className={css.bring}><h3>Ask them at the end</h3><p>{session.finalWord}</p></section>
        <a className={css.spain} href="/coaches?from=session-maker">
          <strong>Take this team to train in Spain</strong>
          <span>Odisea Tours plans soccer trips for clubs. Tell Juan your dates.</span>
        </a>
      </div>
    );
  }

  const busy = progress !== null;
  return (
    <div className={css.grass}>
      <div className={css.lines} aria-hidden />
      <p className={css.brand}>
        <b>Session Maker</b>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a href="/coaches?from=session-maker"><span>by</span><img src="/session-maker/odisea-white.png" alt="Odisea Tours" /></a>
      </p>
      <Bibs count={request.players} busy={busy} />
      {busy ? (
        <div className={css.making} role="status">
          <h1>{progress.length ? "Setting up the field" : "Planning your session"}</h1>
          <p>This takes about a minute.</p>
          <ol>{progress.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </div>
      ) : (
        <form className={css.form} onSubmit={make}>
          <h1 className={css.sentence}>
            I have{" "}
            <select aria-label="Number of players" value={request.players} onChange={(e) => set({ players: +e.target.value })}>
              {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => <option key={i} value={i + MIN_PLAYERS}>{i + MIN_PLAYERS}</option>)}
            </select>{" "}
            <select aria-label="Age group" value={request.age} onChange={(e) => set({ age: e.target.value })}>{AGES.map((a) => <option key={a}>{a}</option>)}</select>{" "}
            players for{" "}
            <select aria-label="Minutes" value={request.minutes} onChange={(e) => set({ minutes: +e.target.value })}>{MINUTES.map((m) => <option key={m}>{m}</option>)}</select>{" "}
            minutes. We&apos;ll work&nbsp;on
          </h1>
          <textarea ref={topicRef} rows={2} className={css.topic} aria-label="What you want to work on" placeholder="dribbling past a defender" maxLength={160} value={request.topic}
            onChange={(e) => { set({ topic: e.target.value.replace(/\n/g, " ") }); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
          <div className={css.ideas}>{IDEAS.map((t) => <button type="button" key={t} aria-pressed={request.topic === t} onClick={() => { set({ topic: t }); setError(""); }}>{t}</button>)}</div>
          {error && <p role="alert" className={css.error}>{error}</p>}
          <div className={css.go}>
            <button type="submit" className={css.red}>Make my session</button>
            {last.session && last.request && <button type="button" className={css.lastOne} onClick={() => show(last.session!, last.request!)}>Open my last one</button>}
          </div>
        </form>
      )}
    </div>
  );
}
