"use client";
import { useEffect, useRef, useState } from "react";

type Pt = { x: number; y: number };
type Leg = { flight: string; road: string; w: number; h: number };

// S-curves that always move down the page, so scroll position maps to one place on the route.
const curve = (p: Pt[]) =>
  p.slice(1).reduce((d, b, i) => {
    const a = p[i], m = (a.y + b.y) / 2;
    return `${d}C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`;
  }, p.length ? `M${p[0].x} ${p[0].y}` : "");

/** Draws the trip behind the page: flight to Madrid, then the road. It joins every [data-way] marker. */
export default function Route() {
  const svg = useRef<SVGSVGElement>(null);
  const flight = useRef<SVGPathElement>(null);
  const road = useRef<SVGPathElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const [leg, setLeg] = useState<Leg | null>(null);

  useEffect(() => {
    const root = svg.current?.parentElement;
    if (!root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const ways = [...root.querySelectorAll<HTMLElement>("[data-way]")]
        .map((el) => {
          const b = el.getBoundingClientRect();
          return { x: Math.round(b.left - r.left), y: Math.round(b.top - r.top), land: el.dataset.way === "land" };
        })
        .sort((a, b) => a.y - b.y);
      const land = ways.findIndex((p) => p.land);
      setLeg({ flight: curve(ways.slice(0, land + 1)), road: curve(ways.slice(land)), w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const root = svg.current?.parentElement, a = flight.current, b = road.current, m = mover.current;
    if (!leg || !root || !a || !b || !m) return;
    const sample = (path: SVGPathElement) => {
      const total = path.getTotalLength(), n = Math.ceil(total / 12);
      return Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((total * i) / n));
    };
    const fly = sample(a), pts = [...fly, ...sample(b)];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let now = -1, raf = 0;
    const target = () => {
      const y = innerHeight * 0.56 - root.getBoundingClientRect().top;
      let i = pts.findIndex((p) => p.y >= y);
      if (i < 0) i = pts.length - 1;
      return i;
    };
    const place = () => {
      const i = Math.min(pts.length - 1, Math.max(0, Math.round(now)));
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 3)], o = pts[Math.max(0, i - 3)];
      const deg = (Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI;
      m.style.transform = `translate(${p.x}px,${p.y}px) rotate(${deg}deg)`;
      m.dataset.mode = i < fly.length - 4 ? "plane" : "coach";
      m.style.opacity = "1";
    };
    const tick = () => {
      const t = target();
      now += (t - now) * 0.14;
      if (Math.abs(t - now) < 0.4) now = t;
      place();
      raf = now === t ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (still) { now = target(); place(); } else if (!raf) raf = requestAnimationFrame(tick);
    };
    now = target();
    place();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [leg]);

  return (
    <>
      <svg ref={svg} aria-hidden="true" width={leg?.w ?? 0} height={leg?.h ?? 0} className="absolute inset-0 -z-[5] pointer-events-none [--road:26px] md:[--road:44px]">
        {leg && (
          <>
            <path ref={flight} d={leg.flight} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 15" />
            <g fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 5px 5px rgba(20,10,10,.38))" }}>
              <path ref={road} d={leg.road} stroke="#FBF4E4" style={{ strokeWidth: "calc(var(--road) + 8px)" }} />
            </g>
            <path d={leg.road} fill="none" stroke="#46414A" strokeLinecap="round" style={{ strokeWidth: "var(--road)" }} />
            <path d={leg.road} fill="none" stroke="#FBF4E4" strokeWidth={3} strokeDasharray="18 16" />
          </>
        )}
      </svg>
      <div ref={mover} aria-hidden="true" data-mode="plane" className="group absolute left-0 top-0 -z-[4] size-0 opacity-0 pointer-events-none">
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/coaches/map/plane.webp" alt="" width={300} height={283} className="absolute max-w-none w-[104px] md:w-[168px] h-auto -translate-x-1/2 -translate-y-1/2 transition-[scale,opacity] duration-500 drop-shadow-[0_18px_10px_rgba(0,0,0,.35)] group-data-[mode=coach]:scale-50 group-data-[mode=coach]:opacity-0" />
        <img src="/coaches/map/coach.webp" alt="" width={360} height={91} className="absolute max-w-none w-[92px] md:w-[150px] h-auto -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 drop-shadow-[0_6px_5px_rgba(0,0,0,.5)] group-data-[mode=plane]:opacity-0" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </>
  );
}

/** On phones the form is above the trip, so a button to it stays in reach while it is off screen. */
export function StickyButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setShow(seen.size === 0);
    });
    ["form", "start"].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <a href="#form" inert={!show} className={`lg:hidden fixed z-40 left-4 right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] h-14 grid place-items-center bg-[#D3262E] text-white text-lg font-bold shadow-[0_10px_28px_rgba(0,0,0,.4)] transition-transform duration-300 ${show ? "" : "translate-y-28"}`}>
      Tell Juan your dates
    </a>
  );
}
