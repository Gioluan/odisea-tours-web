// One drawing, two outputs: this turns a drill diagram into plain shapes, and
// both the web page and the PDF draw the same shapes.
import type { Diagram, DMove, Team } from "./types";

export type Shape =
  | { t: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number; dash?: string; r?: number; o?: number }
  | { t: "circle"; x: number; y: number; r: number; fill?: string; stroke?: string; sw?: number; dash?: string }
  | { t: "path"; d: string; fill?: string; stroke?: string; sw?: number; dash?: string }
  | { t: "text"; x: number; y: number; s: string; size: number; fill: string };

export interface Look { grassA: string; grassB: string; line: string; arrow: string; label: string }
export const SCREEN: Look = { grassA: "#3B8544", grassB: "#357B3E", line: "#F4F8EE", arrow: "#FFFFFF", label: "#F4F8EE" };
// Pale grass: prints clean, spares ink, and still reads in black and white.
export const PRINT: Look = { grassA: "#DCEBD2", grassB: "#D0E3C4", line: "#FFFFFF", arrow: "#14202B", label: "#3A5A3C" };

export const BIB: Record<Team, { fill: string; ink: string; edge: string }> = {
  attack: { fill: "#FFC142", ink: "#14202B", edge: "#14202B" },
  defend: { fill: "#14202B", ink: "#FFFFFF", edge: "#FFFFFF" },
  neutral: { fill: "#FFFFFF", ink: "#14202B", edge: "#14202B" },
  keeper: { fill: "#D3262E", ink: "#FFFFFF", edge: "#FFFFFF" },
};

export const W = 160;
const PAD = 9;
export const sceneHeight = (d: Diagram) => Math.round(W * Math.min(0.75, Math.max(0.5, d.widthYards / d.lengthYards))) + PAD * 2;
export const sceneWidth = W + PAD * 2;

type Pt = { x: number; y: number };
const n = (v: number) => Math.round(v * 100) / 100;

export const stepCount = (d: Diagram) => d.moves.reduce((m, q) => Math.max(m, q.step), 0);

/** Where everyone is after `time` steps (2.5 = halfway through the third). */
function stateAt(d: Diagram, time: number) {
  const pos = new Map<string, Pt>(d.players.map((p) => [p.id, { x: p.x, y: p.y }]));
  let holder = d.ballAt;
  let ball: Pt | null = holder ? { ...pos.get(holder)! } : null;
  let dribbling = "";
  const from = new Map<DMove, Pt>();
  const to = new Map<DMove, Pt>();
  for (let s = 1; s <= stepCount(d); s++) {
    const raw = Math.min(1, Math.max(0, time - (s - 1)));
    const k = raw * raw * (3 - 2 * raw);
    const start = new Map([...pos].map(([id, p]) => [id, { ...p }]));
    const now = d.moves.filter((m) => m.step === s);
    const ends = new Map<string, Pt>();
    now.filter((m) => m.kind === "run" || m.kind === "dribble").forEach((m) => ends.set(m.player, { x: m.x, y: m.y }));
    let next = holder;
    for (const m of now) {
      const a = start.get(m.player)!;
      // A pass always reaches its receiver, wherever that player ends up.
      const b = m.kind === "pass" && m.toPlayer ? ends.get(m.toPlayer) ?? start.get(m.toPlayer)! : { x: m.x, y: m.y };
      from.set(m, a); to.set(m, b);
      const p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      if (m.kind === "run" || m.kind === "dribble") pos.set(m.player, p);
      if (m.kind !== "run" && raw > 0) { ball = p; dribbling = m.kind === "dribble" && raw < 1 ? m.player : ""; }
      if (m.kind === "pass") next = m.toPlayer;
      if (m.kind === "shot") next = "";
    }
    if (raw >= 1) holder = next;
    if (raw < 1 && time > s - 1) break;
  }
  const carrying = holder && !d.moves.some((m) => m.kind !== "run" && m.step === Math.floor(time) + 1 && time > m.step - 1);
  if (carrying) ball = { ...pos.get(holder)! };
  return { pos, ball, from, to, holder: carrying ? holder : dribbling };
}

/** `time` undefined draws the start position with every arrow; a number draws that moment of the play. */
export function buildScene(d: Diagram, look: Look, time?: number): Shape[] {
  const H = sceneHeight(d) - PAD * 2;
  const X = (v: number) => PAD + (v / 100) * W;
  const Y = (v: number) => PAD + (v / 100) * H;
  const out: Shape[] = [];
  const r = d.players.length > 16 ? 4.3 : 5;

  out.push({ t: "rect", x: 0, y: 0, w: sceneWidth, h: H + PAD * 2, fill: look.grassA });
  for (let i = 1; i < 10; i += 2) out.push({ t: "rect", x: (sceneWidth / 10) * i, y: 0, w: sceneWidth / 10, h: H + PAD * 2, fill: look.grassB });

  const line = { stroke: look.line, sw: look === PRINT ? 1.3 : 0.8 };
  out.push({ t: "rect", x: PAD, y: PAD, w: W, h: H, ...line });
  if (d.field === "full") {
    out.push({ t: "path", d: `M${PAD + W / 2} ${PAD}V${PAD + H}`, ...line }, { t: "circle", x: PAD + W / 2, y: PAD + H / 2, r: H * 0.13, ...line });
    out.push({ t: "rect", x: PAD, y: n(PAD + H * 0.24), w: W * 0.15, h: n(H * 0.52), ...line }, { t: "rect", x: PAD + W * 0.85, y: n(PAD + H * 0.24), w: W * 0.15, h: n(H * 0.52), ...line });
  }
  if (d.field === "half") {
    out.push({ t: "rect", x: PAD + W * 0.7, y: n(PAD + H * 0.2), w: W * 0.3, h: n(H * 0.6), ...line }, { t: "rect", x: PAD + W * 0.9, y: n(PAD + H * 0.36), w: W * 0.1, h: n(H * 0.28), ...line });
    out.push({ t: "path", d: `M${PAD} ${n(PAD + H / 2 - H * 0.16)}A${n(H * 0.16)} ${n(H * 0.16)} 0 0 1 ${PAD} ${n(PAD + H / 2 + H * 0.16)}`, ...line });
  }
  for (const z of d.zones) {
    out.push({ t: "rect", x: n(X(z.x)), y: n(Y(z.y)), w: n((z.w / 100) * W), h: n((z.h / 100) * H), fill: "#FFFFFF", o: look === PRINT ? 0.5 : 0.16, stroke: look.label, sw: 0.5, dash: "2 1.6" });
    if (z.label) out.push({ t: "text", x: n(X(z.x + z.w / 2)), y: n(Y(z.y) + 5), s: z.label, size: 4, fill: look.label });
  }
  for (const g of d.goals) {
    const across = g.side === "left" || g.side === "right";
    const len = g.size === "full" ? Math.min(26, H * 0.28) : 11;
    const c = across ? Y(g.position) : X(g.position);
    const box = g.side === "left" ? { x: PAD - 6, y: c - len / 2, w: 6, h: len } : g.side === "right" ? { x: PAD + W, y: c - len / 2, w: 6, h: len }
      : g.side === "top" ? { x: c - len / 2, y: PAD - 6, w: len, h: 6 } : { x: c - len / 2, y: PAD + H, w: len, h: 6 };
    out.push({ t: "rect", ...box, fill: "#FFFFFF", o: 0.75, stroke: "#14202B", sw: 1 });
    let net = "";
    for (let q = 3; q < len - 1; q += 3) net += across ? `M${n(box.x)} ${n(box.y + q)}h6` : `M${n(box.x + q)} ${n(box.y)}v6`;
    out.push({ t: "path", d: net, stroke: "#14202B", sw: 0.25 });
  }
  const cone = (x: number, y: number) => out.push({ t: "path", d: `M${n(x)} ${n(y - 2.6)}L${n(x + 2.3)} ${n(y + 1.7)}H${n(x - 2.3)}Z`, fill: "#F26B21", stroke: "#FFFFFF", sw: 0.4 });
  if (d.field === "grid") [[0, 0], [100, 0], [0, 100], [100, 100]].forEach(([x, y]) => cone(X(x), Y(y)));
  d.cones.forEach((c) => cone(X(c.x), Y(c.y)));

  const playing = time !== undefined;
  const st = stateAt(d, playing ? time : 0);
  // The still drawing shows the whole play, so each arrow starts where the last one ended.
  const paths = playing ? st : stateAt(d, stepCount(d));
  const labels: Shape[] = [];
  const taken: Pt[] = d.players.map((p) => ({ x: X(p.x), y: Y(p.y) }));
  const upTo = playing ? Math.floor(time) + 1 : Infinity;
  d.moves.filter((m) => m.step <= upTo && (!playing || time > 0)).forEach((m) => {
    const a0 = paths.from.get(m), b0 = paths.to.get(m);
    if (!a0 || !b0) return;
    const a = { x: X(a0.x), y: Y(a0.y) }, b = { x: X(b0.x), y: Y(b0.y) };
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < r * 2) return;
    const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len }, v = { x: -u.y, y: u.x };
    const s0 = r + 1.4, s1 = len - (m.kind === "pass" ? r + 1.6 : 0.5);
    if (s1 - s0 < 3) return;
    const at = (s: number, off = 0) => `${n(a.x + u.x * s + v.x * off)} ${n(a.y + u.y * s + v.y * off)}`;
    const head = 3.6, stop = s1 - head + 0.4;
    let path = `M${at(s0)}L${at(stop)}`;
    if (m.kind === "dribble") {
      path = `M${at(s0)}`;
      const waves = Math.max(2, Math.round((stop - s0) / 5)), w = (stop - s0) / waves;
      for (let i = 0; i < waves; i++) path += `Q${at(s0 + w * (i + 0.5), i % 2 ? 3.2 : -3.2)} ${at(s0 + w * (i + 1))}`;
    }
    out.push({ t: "path", d: path, stroke: look.arrow, sw: m.kind === "shot" ? 1.9 : 1, dash: m.kind === "run" ? "2.6 1.8" : undefined });
    out.push({ t: "path", d: `M${at(s1)}L${at(s1 - head, 1.9)}L${at(s1 - head, -1.9)}Z`, fill: look.arrow });
    // On a short arrow the number sits beside it, so the arrow stays visible.
    // Elsewhere, take the first place along the arrow that is clear of players and other numbers.
    const off = s1 - s0 < 15 ? 4.4 : 0;
    const spots = [0.5, 0.38, 0.62, 0.26, 0.74, 0.16].flatMap((f) => [off, -off].map((o) => at(s0 + (s1 - s0) * f, o).split(" ").map(Number)));
    const room = (q: number[]) => Math.min(...taken.map((t) => Math.hypot(t.x - q[0], t.y - q[1])));
    const mid = spots.find((q) => room(q) > r + 3.2) ?? spots.reduce((p, q) => (room(q) > room(p) ? q : p));
    taken.push({ x: mid[0], y: mid[1] });
    labels.push({ t: "circle", x: mid[0], y: mid[1], r: 2.7, fill: look === PRINT ? "#FFFFFF" : "#14202B", stroke: look.arrow, sw: 0.4 },
      { t: "text", x: mid[0], y: mid[1] + 1.25, s: String(m.step), size: 3.6, fill: look === PRINT ? "#14202B" : "#FFFFFF" });
  });
  if (!playing) out.push(...labels);

  for (const p of d.players) {
    const q = st.pos.get(p.id)!, c = BIB[p.team], x = n(X(q.x)), y = n(Y(q.y));
    out.push({ t: "circle", x, y, r, fill: c.fill, stroke: c.edge, sw: 0.7 });
    const id = p.id.toUpperCase().slice(0, 3);
    out.push({ t: "text", x, y: n(y + r * 0.31), s: id, size: id.length > 2 ? r * 0.72 : r * 0.88, fill: c.ink });
  }
  if (st.ball) {
    const held = !!st.holder, x = n(X(st.ball.x) + (held ? r * 0.8 : 0)), y = n(Y(st.ball.y) + (held ? r * 0.85 : 0));
    out.push({ t: "circle", x, y, r: 2.1, fill: "#FFFFFF", stroke: "#14202B", sw: 0.7 }, { t: "circle", x, y, r: 0.7, fill: "#14202B" });
  }
  return out;
}
