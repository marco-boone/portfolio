// Client helpers shared by the OnlyPropFirms concepts.
import { plans, shows, type Plan, type Show } from "../data/opf";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export type ET = { dow: number; h: number; m: number; s: number; mins: number };

export function etNow(d = new Date()): ET {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  const h = Number(p.hour) % 24, m = Number(p.minute), s = Number(p.second);
  return { dow: DOW.indexOf(p.weekday), h, m, s, mins: h * 60 + m };
}

export const hhmmss = (t: ET) => [t.h, t.m, t.s].map((n) => String(n).padStart(2, "0")).join(":");

export type ShowState = { show: Show; live: boolean; until: number }; // until = minutes to start (or to end when live)

export function showState(show: Show, t = etNow()): ShowState {
  if (show.days.includes(t.dow) && t.mins >= show.start && t.mins < show.end)
    return { show, live: true, until: show.end - t.mins };
  for (let d = 0; d <= 7; d++) {
    const dow = (t.dow + d) % 7;
    if (!show.days.includes(dow)) continue;
    const until = d * 1440 + show.start - t.mins;
    if (until > 0) return { show, live: false, until };
  }
  return { show, live: false, until: Infinity };
}

/** The live show, or else the one starting soonest. */
export function onAir(t = etNow()): ShowState {
  const all = shows.map((s) => showState(s, t));
  return all.find((s) => s.live) ?? all.sort((a, b) => a.until - b.until)[0];
}

export function countdown(mins: number) {
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

/** CME futures session, roughly: RTH 9:30–16:00 ET, Globex otherwise, closed Fri 17:00 → Sun 18:00 and the daily 17:00 break. */
export function session(t = etNow()) {
  const { dow, mins } = t;
  if (dow === 6 || (dow === 5 && mins >= 1020) || (dow === 0 && mins < 1080)) return "closed";
  if (mins >= 1020 && mins < 1080) return "break";
  if (dow >= 1 && dow <= 5 && mins >= 570 && mins < 960) return "rth";
  return "globex";
}

export type Style = "intraday" | "eod" | "any";
export type Priority = "cheap" | "fast" | "room";

export function recommend(style: Style, priority: Priority): Plan {
  const pool = plans.filter((p) => style === "any" || (style === "eod") === p.eod);
  const by: Record<Priority, (a: Plan, b: Plan) => number> = {
    cheap: (a, b) => a.cost - b.cost,
    fast: (a, b) => a.payoutDays - b.payoutDays || a.cost - b.cost,
    room: (a, b) => b.dd - a.dd || a.cost - b.cost,
  };
  return [...pool].sort(by[priority])[0];
}

/** Wire every [data-copy] button: copies its value and sets data-copied for a moment. */
export function wireCopy(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-copy]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(el.dataset.copy!);
      } catch {
        /* clipboard blocked: still show the state so the code is visible */
      }
      el.dataset.copied = "";
      clearTimeout((el as any)._t);
      (el as any)._t = setTimeout(() => delete el.dataset.copied, 1600);
    });
  });
}

/** Minutes until midnight ET: "deal resets tonight" countdowns. */
export const toMidnight = (t = etNow()) => 1440 * 60 - (t.mins * 60 + t.s);

export const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
