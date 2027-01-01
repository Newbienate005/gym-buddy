{
const PLAN_KEY = "gymbuddy.plan";
const $ = s => document.querySelector(s);
const SHARE_ICON = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>`;
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// The active plan. Each plan keeps its own ladders, days and saved data under its own key.
let P, KEY, LADDERS, DAYS, L, D;
function usePlan(id) {
  P = PROGRAMS[id] || PROGRAMS.gym;
  KEY = P.key; LADDERS = P.ladders; DAYS = P.days;
  L = Object.fromEntries(LADDERS.map(l => [l.id, l]));
  D = Object.fromEntries(DAYS.map(d => [d.id, d]));
  document.documentElement.dataset.prog = P.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", P.theme);
  const chip = $("#plan-btn"); if (chip) chip.textContent = P.name;
}
function storedPlan() { try { return localStorage.getItem(PLAN_KEY); } catch (e) { return null; } }
function hasData(key) { try { return !!localStorage.getItem(key); } catch (e) { return false; } }

// ---------- storage ----------
let canSave = true;
function blank() {
  return { v: 1, settings: { rest: P.rest }, steps: Object.fromEntries(LADDERS.map(l => [l.id, 0])), sessions: [], weights: [], active: null };
}
function normalise(s) {
  const b = blank();
  if (!s || typeof s !== "object") return b;
  s.settings = Object.assign(b.settings, s.settings || {});
  s.steps = Object.assign(b.steps, s.steps || {});
  for (const id in s.steps) if (!L[id]) delete s.steps[id]; else s.steps[id] = Math.max(0, Math.min(L[id].steps.length - 1, s.steps[id] | 0));
  s.sessions = Array.isArray(s.sessions) ? s.sessions.filter(x => x && Array.isArray(x.sets)) : [];
  s.weights = Array.isArray(s.weights) ? s.weights.filter(w => w && w.date && +w.kg > 0) : [];
  if (s.active && (!D[s.active.day] || !Array.isArray(s.active.sets))) s.active = null;
  s.v = 1;
  return s;
}
function load(fallback) {
  try { const raw = localStorage.getItem(KEY); if (raw) return normalise(JSON.parse(raw)); }
  catch (e) { canSave = false; }
  return normalise(fallback);
}
let state;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { canSave = false; }
}

// ---------- dates ----------
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function weekStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
const WEEK = 7 * 864e5;
const fmtDay = t => new Date(t).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
const mins = ms => { const m = Math.max(1, Math.round(ms / 60000)); return `${m} ${m === 1 ? "minute" : "minutes"}`; };

// ---------- helpers ----------
const stepOf = (lid, i) => L[lid].steps[i];
const rangeOf = (lid, i) => stepOf(lid, i).range || L[lid].range;
const unitWord = lid => L[lid].unit === "secs" ? "sec" : "reps";
function lastSetsFor(lid, excludeId) {
  for (let i = state.sessions.length - 1; i >= 0; i--) {
    const s = state.sessions[i];
    if (s.id === excludeId) continue;
    const sets = s.sets.filter(x => x.ex === lid);
    if (sets.length) return sets;
  }
  return null;
}
function nextDay() {
  const last = state.sessions[state.sessions.length - 1];
  if (!last) return DAYS[0];
  const i = DAYS.findIndex(d => d.id === last.day);
  return DAYS[(i + 1) % DAYS.length];
}
function streak() {
  const weeks = new Set(state.sessions.map(s => weekStart(s.end || s.start)));
  let w = weekStart(Date.now());
  if (!weeks.has(w)) w -= WEEK;
  let n = 0;
  while (weeks.has(w)) { n++; w = weekStart(w - WEEK / 2); }
  return n;
}
const thisWeek = () => state.sessions.filter(s => weekStart(s.end || s.start) === weekStart(Date.now())).length;

// Level-up: the last two sessions at this step had every target set at the top of the range.
function levelUps(session) {
  const out = [];
  for (const [lid, target] of D[session.day].plan) {
    if (out.some(o => o.lid === lid)) continue;
    const step = state.steps[lid];
    if (step >= L[lid].steps.length - 1) continue;
    const hi = rangeOf(lid, step)[1];
    let good = 0;
    for (let i = state.sessions.length - 1; i >= 0 && good < 2; i--) {
      const sets = state.sessions[i].sets.filter(x => x.ex === lid);
      if (!sets.length) continue;
      const at = sets.filter(x => x.step === step);
      if (at.length < sets.length) break;
      const need = D[state.sessions[i].day].plan.filter(p => p[0] === lid).reduce((a, p) => a + p[1], 0);
      if (at.length >= need && at.every(x => x.val >= hi && x.feel !== "hurt")) good++;
      else break;
    }
    if (good >= 2) out.push({ lid, from: step });
  }
  return out;
}

// ---------- rest timer ----------
let timer = null, audio = null;
const calm = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
// Confetti burst from a point, for finishing a workout or moving up a ladder.
function burst(x = innerWidth / 2, y = innerHeight / 3, n = 36) {
  if (calm()) return;
  const box = document.createElement("div");
  box.className = "burst"; box.style.left = x + "px"; box.style.top = y + "px";
  const cols = P.confetti;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 90 + Math.random() * 140;
    return `<i style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 60).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--c:${cols[i % cols.length]};--d:${(700 + Math.random() * 500).toFixed(0)}ms"></i>`;
  }).join("");
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1400);
}
function countUp() {
  if (calm()) return;
  document.querySelectorAll("[data-count]").forEach(el => {
    const to = +el.dataset.count; if (!to) return;
    const t0 = performance.now(), dur = 700;
    const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    el.textContent = "0"; requestAnimationFrame(step);
  });
}
let justLogged = null, lastKey = "";
function beep() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + 0.35);
  } catch (e) {}
}
function startRest(sec) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
  timer = { end: Date.now() + sec * 1000, total: sec * 1000 };
  tick();
}
function tick() {
  const bar = $("#rest");
  if (!timer) { bar.hidden = true; return; }
  const left = Math.ceil((timer.end - Date.now()) / 1000);
  if (left <= 0) {
    timer = null;
    bar.classList.add("done");
    setTimeout(() => { bar.classList.remove("done"); if (!timer) bar.hidden = true; }, calm() ? 0 : 900);
    buzz([200, 100, 200]);
    beep();
    return;
  }
  bar.hidden = false; bar.classList.remove("done");
  const frac = Math.max(0, Math.min(1, (timer.end - Date.now()) / timer.total));
  $("#ring-fg").style.strokeDashoffset = (100 - frac * 100).toFixed(2);
  bar.classList.toggle("last", left <= 5);
  $("#rest-time").textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  clearTimeout(timer.t);
  timer.t = setTimeout(tick, 250);
}

// ---------- dialog ----------
function dialog(html, onClick) {
  const d = $("#dlg");
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  d.hidden = false;
  d.onclick = e => {
    if (e.target === d) { d.hidden = true; return; }
    const b = e.target.closest("[data-a]");
    if (b && onClick(b.dataset.a, b) !== false) d.hidden = true;
  };
  d.querySelector("button")?.focus();
}

// ---------- views ----------
let view = "today", openSkill = null, progTab = "dash";
const views = ["today", "progress", "moves", "skills", "more"];
function go(v) {
  const [base, sub] = String(v || "").split("/");
  // #history still works: it opens the Progress tab on its workout list.
  progTab = base === "history" ? "history" : "dash";
  view = base === "history" ? "progress" : views.includes(base) ? base : "today";
  openSkill = view === "skills" && SKILL[sub] ? sub : null;
  render();
}

// ---------- skill guides ----------
// Progress is kept under its own key for each plan (for example gymbuddy.v1.skills), apart from workout data.
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));
const skillKey = () => KEY + ".skills";
function loadSkills() {
  try { const o = JSON.parse(localStorage.getItem(skillKey()) || "{}"); return cleanSkills(o); } catch (e) { return {}; }
}
function cleanSkills(o) {
  const out = {};
  if (o && typeof o === "object") for (const id in o) if (SKILL[id]) out[id] = Math.max(0, Math.min(SKILL[id].steps.length, o[id] | 0));
  return out;
}
let skills = {};
function saveSkills() { try { localStorage.setItem(skillKey(), JSON.stringify(skills)); } catch (e) {} }
// Is this guide step the same move as a step on one of the current plan's ladders?
function ladderLink(st) {
  for (const l of LADDERS) { const i = l.steps.findIndex(x => x.n === st.n); if (i >= 0) return { l, i }; }
  return null;
}

function dayList(d) {
  return d.plan.map(([lid, n]) => `<li><span>${esc(stepOf(lid, state.steps[lid]).n)}</span><span class="dim">${n} × ${rangeOf(lid, state.steps[lid]).join("–")} ${unitWord(lid)}</span></li>`).join("");
}

function renderToday() {
  const nd = nextDay(), s = streak(), w = thisWeek();
  const climbed = Object.values(state.steps).reduce((a, b) => a + b, 0);
  const repsWeek = state.sessions.filter(x => weekStart(x.end || x.start) === weekStart(Date.now())).flatMap(x => x.sets).filter(x => L[x.ex] && L[x.ex].unit === "reps").reduce((a, x) => a + (+x.val || 0), 0);
  const lastW = state.weights[state.weights.length - 1], firstW = state.weights[0];
  const change = lastW && firstW && lastW !== firstW ? (lastW.kg - firstW.kg) : null;
  const weighedThisWeek = lastW && weekStart(new Date(lastW.date + "T12:00").getTime()) === weekStart(Date.now());
  return `
  <section class="hero"><svg class="chev" viewBox="0 0 100 100" aria-hidden="true"><path d="M15 40 50 15 85 40"/><path d="M15 65 50 40 85 65"/><path d="M15 90 50 65 85 90"/></svg>
    <p class="kicker">Next up</p>
    <h1>${esc(nd.name)}: ${esc(nd.title)}</h1>
    <ul class="plan">${dayList(nd)}</ul>
    <button class="big" data-a="start" data-day="${nd.id}">Start ${esc(nd.name)}</button>
  </section>
  <section class="stats">
    <div><b data-count="${w}">${w}</b><span>of ${P.perWeek} sessions this week</span></div>
    <div><b data-count="${s}">${s}</b><span>${s === 1 ? "week" : "weeks"} in a row</span></div>
    <div><b data-count="${state.sessions.length}">${state.sessions.length}</b><span>sessions logged</span></div>
    ${state.sessions.length ? `<button class="ghost share-btn" data-a="share">${SHARE_ICON}Share my progress</button>` : ""}
  </section>
  <section>
    <h2>Your week</h2>
    <div class="days">${DAYS.map(d => `
      <article class="day ${d.id === nd.id ? "on" : ""}">
        <header><h3>${esc(d.name)} <span class="dim">${esc(d.title)}</span></h3>
        <button class="ghost" data-a="start" data-day="${d.id}">Start</button></header>
        <ul class="plan">${dayList(d)}</ul>
      </article>`).join("")}
    </div>
    <p class="dim small">${esc(P.weekNote)}</p>
  </section>
  ${P.weighIns ? "" : `<section>
    <h2>Getting stronger</h2>
    <p class="dim">Toning comes from muscles getting stronger, so this tracks strength, not weight.</p>
    <ul class="plan">
      <li><span>Ladder steps moved up</span><b>${climbed}</b></li>
      <li><span>Reps this week</span><b>${repsWeek}</b></li>
    </ul>
  </section>`}
  ${!P.weighIns ? "" : `<section>
    <h2>Bodyweight</h2>
    <p class="dim">${lastW ? `Last: <b>${esc(lastW.kg)} kg</b> on ${esc(fmtDay(new Date(lastW.date + "T12:00")))}${change !== null ? ` · ${change >= 0 ? "+" : ""}${change.toFixed(1)} kg since you started` : ""}` : "Weigh in once a week, same time of day, to see whether you're gaining."}</p>
    <form id="wform" class="row">
      <label for="kg" class="sr">Weight in kg</label>
      <input id="kg" type="number" inputmode="decimal" step="0.1" min="20" max="250" placeholder="kg" required>
      <button>${weighedThisWeek ? "Update this week" : "Save weight"}</button>
    </form>
  </section>`}
  ${safety()}`;
}

function safety() {
  return `<section class="note">
    <h2>Train safely</h2>
    <ul>
      <li>For towel door rows, only use a door that opens away from you, so each pull presses it into its frame. Close it firmly and lock it if you can, so nobody opens it mid-set. Use a thick towel with the knot on the far side and test it with a hard lean first.</li>
      <li>Push your bed edge or chair back against a wall before incline push-ups, and check chairs for dips${P.id === "tone" ? " or hip thrusts" : ""} can't tip or slide.</li>
      <li>${esc(P.warmup)}</li>
      <li>Some muscle burn is normal. Sharp or joint pain isn't: stop that move and log the set as Hurt.</li>
      <li>${esc(P.food)} This app gives no diet or medical advice; see a professional if pain stays.</li>
    </ul>
  </section>`;
}

function renderWorkout() {
  const a = state.active, d = D[a.day];
  const blocks = [];
  d.plan.forEach(([lid, n], bi) => {
    const step = state.steps[lid], st = stepOf(lid, step), r = rangeOf(lid, step);
    const done = a.sets.filter(x => x.b === bi);
    const prev = lastSetsFor(lid, a.id);
    const guess = done.length ? done[done.length - 1].val : prev ? prev[0].val : r[0];
    const pick = a.feel?.[bi] || "good";
    blocks.push(`
    <article class="ex ${done.length >= n ? "full" : ""}" id="ex${bi}">
      <p class="kicker">${esc(L[lid].focus)} · step ${step + 1} of ${L[lid].steps.length}</p>
      <h2>${esc(st.n)}</h2>
      <div class="demo-wrap">${Demo.svg(st.demo, "Demo of " + st.n)}<ul class="tips">${(st.tips || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <p class="cue">${esc(st.cue)}</p>
      <p class="target">${done.length >= n ? `<span class="check" aria-hidden="true"></span>` : ""}<b>${n} sets</b> of ${r[0]}–${r[1]} ${unitWord(lid)}${prev ? ` <span class="dim">· last time ${prev.map(x => esc(x.val)).join(", ")}</span>` : ""}</p>
      <ol class="sets">${done.map((x, i) => `<li class="${justLogged && justLogged.b === bi && i === done.length - 1 ? "pop" : ""}"><span>Set ${i + 1}</span><b>${esc(x.val)} ${unitWord(lid)}</b><span class="feel f-${esc(x.feel)}">${esc((FEELS.find(f => f.id === x.feel) || FEELS[1]).label)}</span><button class="x" aria-label="Remove set ${i + 1}" data-a="unset" data-b="${bi}" data-i="${i}">×</button></li>`).join("")}</ol>
      ${done.some(x => x.feel === "hurt") && step > 0 ? `<p class="warn">That hurt. Switch to the easier step for the rest of today, and see a professional if pain stays. <button class="ghost" data-a="easier" data-l="${lid}">Use easier step</button></p>` : done.some(x => x.feel === "hurt") ? `<p class="warn">That hurt. Stop this move for today, and see a professional if pain stays.</p>` : ""}
      <div class="log">
        <div class="stepper">
          <button type="button" data-a="dec" data-b="${bi}" aria-label="Fewer">−</button>
          <input id="val${bi}" type="number" inputmode="numeric" min="0" max="600" value="${esc(guess)}" aria-label="${L[lid].unit === "secs" ? "Seconds held" : "Reps done"}">
          <button type="button" data-a="inc" data-b="${bi}" aria-label="More">+</button>
        </div>
        <div class="feels" role="group" aria-label="How it felt">${FEELS.map(f => `<button type="button" class="${f.id === pick ? "on" : ""}" data-a="feel" data-b="${bi}" data-f="${f.id}">${f.label}</button>`).join("")}</div>
        <button class="big" data-a="log" data-b="${bi}">${done.length >= n ? "Log extra set" : `Log set ${done.length + 1} of ${n}`}</button>
      </div>
      <p class="swap"><button class="link" data-a="easier" data-l="${lid}" ${step === 0 ? "disabled" : ""}>Easier step</button><button class="link" data-a="harder" data-l="${lid}" ${step >= L[lid].steps.length - 1 ? "disabled" : ""}>Harder step</button></p>
    </article>`);
  });
  const total = d.plan.reduce((x, p) => x + p[1], 0);
  return `
  <section class="wk-head">
    <p class="kicker">${esc(d.name)} · started ${new Date(a.start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>
    <h1>${esc(d.title)}</h1>
    <div class="bar"><i style="width:${Math.min(100, a.sets.length / total * 100)}%"></i></div>
    <p class="dim">${a.sets.length} of ${total} sets logged · rest ${state.settings.rest} s between sets</p>
  </section>
  ${blocks.join("")}
  <section class="row end">
    <button class="ghost" data-a="cancel">Discard workout</button>
    <button class="big" data-a="finish">Finish workout</button>
  </section>`;
}

function progTabs() {
  return `<div class="ptabs feels" role="group" aria-label="Progress view">${[["progress", "Dashboard"], ["history", "Workout history"]].map(([v, t]) => `<button class="${(v === "history") === (progTab === "history") ? "on" : ""}" data-a="nav" data-v="${v}" aria-pressed="${(v === "history") === (progTab === "history")}">${t}</button>`).join("")}</div>`;
}
function renderHistory() {
  if (!state.sessions.length) return `<section class="empty"><h1>No workouts yet</h1><p>Finish your first session and it shows up here, grouped by week.</p><button class="big" data-a="nav" data-v="today">Go to today</button></section>`;
  const groups = new Map();
  [...state.sessions].reverse().forEach(s => { const k = weekStart(s.end || s.start); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); });
  let html = `<section class="hist-top">${progTabs()}<h1>Workout history</h1><button class="ghost share-btn" data-a="share">${SHARE_ICON}Share my progress</button></section>`;
  for (const [k, list] of groups) {
    html += `<section><h2>Week of ${esc(new Date(k).toLocaleDateString(undefined, { day: "numeric", month: "short" }))} <span class="dim">· ${list.length} ${list.length === 1 ? "session" : "sessions"}</span></h2>`;
    for (const s of list) {
      const by = [];
      for (const x of s.sets) {
        const st = L[x.ex] ? stepOf(x.ex, Math.min(x.step, L[x.ex].steps.length - 1)) : null;
        // New sets keep their move name. Older sets fall back to the step's old name if a table move was swapped out there.
        const name = typeof x.n === "string" && x.n ? x.n : st ? st.was || st.n : x.ex;
        let g = by.find(y => y.name === name);
        if (!g) by.push(g = { name, vals: [], unit: L[x.ex] ? unitWord(x.ex) : "" });
        g.vals.push(x.val);
      }
      html += `<article class="hist">
        <header><h3>${esc(fmtDay(s.end || s.start))} · ${esc(D[s.day]?.title || s.day)}</h3><span class="dim">${mins((s.end || s.start) - s.start)} · ${s.sets.length} sets</span></header>
        <ul>${by.map(g => `<li><span>${esc(g.name)}</span><span class="dim">${g.vals.map(esc).join(", ")} ${esc(g.unit)}</span></li>`).join("")}</ul>
        <button class="link danger" data-a="delsess" data-id="${esc(s.id)}">Delete this session</button>
      </article>`;
    }
    html += `</section>`;
  }
  return html;
}

// ---------- progress dashboard ----------
// Everything here is worked out from what the app already saves for the current plan. Nothing new is stored.
const when = s => s.end || s.start;
const num = n => Number(n).toLocaleString();
const shortDate = t => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
function lastWeeks(n) {
  const out = []; let w = weekStart(Date.now());
  for (let i = 0; i < n; i++) { out.unshift(w); w = weekStart(w - WEEK / 2); }
  return out;
}
const daysAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
const okSet = x => L[x.ex] && +x.val > 0;
// Column chart drawn as HTML rows. Each item: { v, label, tip, hi }.
function columns(items, goal, unit, aria) {
  const max = Math.max(goal || 0, ...items.map(x => x.v), 1);
  return `<div class="cols" role="img" aria-label="${esc(aria)}">
    ${goal ? `<i class="goal" style="--h:${(goal / max).toFixed(3)}"><span>Goal ${goal}</span></i>` : ""}
    ${items.map(x => `<div class="col ${x.hi ? "hi" : ""} ${x.v ? "" : "zero"}" title="${esc(x.tip)}"><b>${x.v ? esc(x.short ?? num(x.v)) : ""}</b><i style="--h:${(x.v / max).toFixed(3)}"></i><span>${esc(x.label)}</span></div>`).join("")}
  </div>`;
}
// Small line chart. pts: numbers in order. marks: indexes where the ladder step changed.
function spark(pts, marks, aria) {
  if (pts.length < 2) return "";
  const lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo || 1;
  const xy = pts.map((v, i) => [(i / (pts.length - 1) * 100).toFixed(2), (28 - (v - lo) / span * 24).toFixed(2)]);
  const line = xy.map(p => p.join(",")).join(" ");
  return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="${esc(aria)}">
    ${(marks || []).map(i => `<line class="mk" x1="${xy[i][0]}" x2="${xy[i][0]}" y1="0" y2="32"/>`).join("")}
    <polygon class="area" points="0,32 ${line} 100,32"/><polyline points="${line}"/></svg>`;
}
function dashStats() {
  const list = [...state.sessions].sort((a, b) => when(a) - when(b));
  const weeks = lastWeeks(12), now = Date.now();
  const perWeek = weeks.map(w => ({ w, s: list.filter(x => weekStart(when(x)) === w) }));
  const sets = list.flatMap(x => x.sets.filter(okSet).map(y => Object.assign({ at: when(x) }, y)));
  const unitOf = x => L[x.ex].unit;
  const in28 = sets.filter(x => x.at >= daysAgo(27)), prev28 = sets.filter(x => x.at >= daysAgo(55) && x.at < daysAgo(27));
  // Sets per muscle group, with the ladders' own focus names. Groups with the same name (two Abs ladders) add up.
  const groups = [];
  for (const l of LADDERS) { let g = groups.find(x => x.name === l.focus); if (!g) groups.push(g = { name: l.focus, ids: [] }); g.ids.push(l.id); }
  groups.forEach(g => { g.now = in28.filter(x => g.ids.includes(x.ex)).length; g.before = prev28.filter(x => g.ids.includes(x.ex)).length; });
  const timed = list.slice(-10).filter(x => x.end && x.end > x.start);
  const avgMin = timed.length ? Math.round(timed.reduce((a, x) => a + (x.end - x.start), 0) / timed.length / 60000) : 0;
  const feels = FEELS.map(f => ({ f, n: in28.filter(x => x.feel === f.id).length }));
  const ladders = LADDERS.map(l => {
    const cur = state.steps[l.id] || 0, runs = [];
    for (const x of list) {
      const mine = x.sets.filter(y => y.ex === l.id && okSet(y));
      if (mine.length) runs.push({ at: when(x), step: Math.max(...mine.map(y => y.step | 0)), top: Math.max(...mine.map(y => +y.val)), total: mine.reduce((a, y) => a + +y.val, 0) });
    }
    const atCur = runs.filter(r => r.step === cur);
    const best = atCur.reduce((b, r) => (!b || r.top > b.top ? r : b), null);
    const recent = runs.slice(-12), marks = [];
    recent.forEach((r, i) => { if (i && r.step !== recent[i - 1].step) marks.push(i); });
    return { l, cur, runs, atCur, best, recent, marks, first: atCur[0] || null };
  });
  return {
    list, weeks, perWeek, now,
    total: list.length, streak: streak(), week: thisWeek(),
    last28: list.filter(x => when(x) >= daysAgo(27)).length,
    reps28: in28.filter(x => unitOf(x) === "reps").reduce((a, x) => a + +x.val, 0),
    secs28: in28.filter(x => unitOf(x) === "secs").reduce((a, x) => a + +x.val, 0),
    repsWeeks: weeks.map(w => sets.filter(x => weekStart(x.at) === w && unitOf(x) === "reps").reduce((a, x) => a + +x.val, 0)),
    secsWeeks: weeks.map(w => sets.filter(x => weekStart(x.at) === w && unitOf(x) === "secs").reduce((a, x) => a + +x.val, 0)),
    groups, avgMin, feels, ladders,
    climbed: Object.values(state.steps).reduce((a, b) => a + b, 0),
    days: new Set(list.map(x => ymd(new Date(when(x))))),
    daySets: list.reduce((m, x) => { const k = ymd(new Date(when(x))); m[k] = (m[k] || 0) + x.sets.length; return m; }, {})
  };
}
function headline(d) {
  if (d.week >= P.perWeek) return `Week goal done: ${d.week} of ${P.perWeek} sessions`;
  if (d.streak >= 2) return `${d.streak} weeks in a row`;
  if (d.last28) return `${d.last28} ${d.last28 === 1 ? "workout" : "workouts"} in the last 4 weeks`;
  return `${d.total} ${d.total === 1 ? "workout" : "workouts"} logged`;
}
function heatmap(d) {
  // 12 weeks, Monday to Sunday, oldest week on the left.
  const cells = [];
  for (let day = 0; day < 7; day++) for (const w of d.weeks) {
    const t = new Date(w); t.setDate(t.getDate() + day);
    const k = ymd(t), n = d.daySets[k] || 0, future = t.getTime() > d.now;
    cells.push(`<i class="${future ? "fut" : n ? (n >= 12 ? "l3" : n >= 7 ? "l2" : "l1") : ""}" title="${esc(fmtDay(t))}${n ? `: ${n} sets` : ""}"></i>`);
  }
  const active = d.weeks.reduce((a, w) => a + d.perWeek.find(x => x.w === w).s.length, 0);
  return `<div class="heat" role="img" aria-label="${active} workouts in the last 12 weeks, shown as a calendar">${cells.join("")}</div>
    <p class="heat-key"><span>12 weeks ago</span><span>Mon to Sun, top to bottom</span><span>This week</span></p>`;
}
function renderProgress() {
  if (!state.sessions.length) return `<section class="hist-top">${progTabs()}</section><section class="empty"><h1>Your progress shows here</h1><p>Finish your first workout and this page fills in: workouts per week, reps, each muscle group and how each ladder is going.</p><button class="big" data-a="nav" data-v="today">Go to today</button></section>`;
  const d = dashStats();
  const wk = d.perWeek.map((x, i) => ({ v: x.s.length, hi: x.s.length >= P.perWeek, label: i === 11 ? "Now" : i % 3 === 0 ? shortDate(x.w) : "", tip: `Week of ${shortDate(x.w)}: ${x.s.length} of ${P.perWeek}` }));
  const hitWeeks = d.perWeek.filter(x => x.s.length >= P.perWeek).length;
  const rw = d.repsWeeks, thisR = rw[11], lastR = rw[10];
  const change = lastR ? Math.round((thisR - lastR) / lastR * 100) : null;
  const reps = rw.map((v, i) => ({ v, hi: i === 11, short: v >= 1000 ? (v / 1000).toFixed(1) + "k" : String(v), label: i === 11 ? "Now" : i % 3 === 0 ? shortDate(d.weeks[i]) : "", tip: `Week of ${shortDate(d.weeks[i])}: ${num(v)} reps` }));
  const gmax = Math.max(1, ...d.groups.map(g => Math.max(g.now, g.before)));
  const missed = d.groups.filter(g => !g.now).map(g => g.name);
  const feelTotal = d.feels.reduce((a, x) => a + x.n, 0), hurt = d.feels.find(x => x.f.id === "hurt").n;
  const started = SKILLS.filter(s => skills[s.id] !== undefined);
  const wts = P.weighIns ? state.weights : [];
  return `
  <section class="hist-top">${progTabs()}</section>
  <section class="hero prog-hero">
    <p class="kicker">${esc(P.name)} progress</p>
    <h1>${esc(headline(d))}</h1>
    <div class="pfig">
      <div><b data-count="${d.week}">${d.week}</b><span>of ${P.perWeek} this week</span></div>
      <div><b data-count="${d.streak}">${d.streak}</b><span>${d.streak === 1 ? "week" : "weeks"} in a row</span></div>
      <div><b data-count="${d.last28}">${d.last28}</b><span>in 4 weeks</span></div>
      <div><b data-count="${d.total}">${d.total}</b><span>all time</span></div>
    </div>
    ${heatmap(d)}
    <button class="big share-btn" data-a="share">${SHARE_ICON}Share my progress</button>
  </section>
  <section>
    <h2>Workouts per week</h2>
    <p class="dim">You hit your goal of ${P.perWeek} in ${hitWeeks} of the last 12 weeks.${d.avgMin ? ` Your last ${Math.min(10, d.list.filter(x => x.end).length)} workouts took ${d.avgMin} minutes on average.` : ""}</p>
    ${columns(wk, P.perWeek, "", `Workouts per week for 12 weeks. This week ${d.week} of ${P.perWeek}.`)}
  </section>
  <section>
    <h2>Reps per week</h2>
    <p class="dim"><b class="acc">${num(thisR)}</b> reps this week${change === null ? "" : `, ${change >= 0 ? "up" : "down"} ${Math.abs(change)}% on last week's ${num(lastR)}`}. ${d.secsWeeks[11] ? `Plus ${num(d.secsWeeks[11])} seconds of holds.` : ""}</p>
    ${columns(reps, 0, "reps", `Reps per week for 12 weeks. This week ${thisR}.`)}
    <p class="dim small">A week's reps can drop after you move up a ladder step. Harder moves mean fewer reps, and that's progress.</p>
  </section>
  <section>
    <h2>Each muscle group</h2>
    <p class="dim">Sets in the last 4 weeks, with the 4 weeks before as the thin line.${missed.length ? ` Nothing logged yet for ${esc(missed.join(", "))}.` : ""}</p>
    <ul class="hbars">${d.groups.map(g => `<li><span>${esc(g.name)}</span><span class="hb"><i style="width:${(g.now / gmax * 100).toFixed(1)}%"></i><em style="width:${(g.before / gmax * 100).toFixed(1)}%"></em></span><b>${g.now}</b></li>`).join("")}</ul>
  </section>
  <section>
    <h2>Each ladder</h2>
    <p class="dim">Where you are on each ladder, your best set at that step, and your top set each session. A dotted line marks a step change.</p>
    <div class="lcards">${d.ladders.map(x => {
      const st = stepOf(x.l.id, x.cur), u = unitWord(x.l.id), n = x.l.steps.length;
      const gain = x.best && x.first && x.atCur.length > 1 && x.best.top > x.first.top ? ` You started this step at ${x.first.top}.` : "";
      return `<article class="lcard">
        <p class="kicker">${esc(x.l.focus)}</p>
        <h3>${esc(st.n)}</h3>
        <p class="steps" aria-label="Step ${x.cur + 1} of ${n}">${x.l.steps.map((_, i) => `<i class="${i < x.cur ? "done" : i === x.cur ? "on" : ""}"></i>`).join("")}<span>Step ${x.cur + 1} of ${n}</span></p>
        ${x.best ? `<p class="best"><b>${esc(x.best.top)} ${u}</b> <span class="dim">is your best set at this step, on ${esc(shortDate(x.best.at))}.${esc(gain)}</span></p>` : `<p class="dim small">${x.runs.length ? "No sets at this step yet." : "Not trained yet."}</p>`}
        ${spark(x.recent.map(r => r.top), x.marks, `Top set per session for ${x.l.name}, last ${x.recent.length} sessions`)}
      </article>`;
    }).join("")}</div>
    <p class="dim small">You've moved up ${d.climbed} ladder ${d.climbed === 1 ? "step" : "steps"} in total.</p>
  </section>
  ${feelTotal ? `<section>
    <h2>How sets felt</h2>
    <p class="dim">${feelTotal} sets in the last 4 weeks.${hurt ? ` ${hurt} ${hurt === 1 ? "was" : "were"} logged as Hurt, so go easy on that move, and see a professional if pain stays.` : ""}</p>
    <div class="feelbar" role="img" aria-label="${esc(d.feels.map(x => `${x.f.label} ${x.n}`).join(", "))}">${d.feels.filter(x => x.n).map(x => `<i class="f-${x.f.id}" style="flex:${x.n}"><span>${esc(x.f.label)} ${x.n}</span></i>`).join("")}</div>
  </section>` : ""}
  ${started.length ? `<section>
    <h2>Skill guides</h2>
    <ul class="plan">${started.map(s => { const at = skills[s.id], n = s.steps.length; return `<li><span>${esc(s.name)}</span><span class="dim">${at >= n ? "Done" : `Step ${at + 1} of ${n}`}</span><span class="bar skbar" aria-hidden="true"><i style="width:${Math.round(Math.min(at, n) / n * 100)}%"></i></span></li>`; }).join("")}</ul>
  </section>` : ""}
  ${P.weighIns ? `<section>
    <h2>Bodyweight</h2>
    ${wts.length >= 2 ? `<p class="dim">${esc(wts[0].kg)} kg on ${esc(shortDate(new Date(wts[0].date + "T12:00")))} to <b class="acc">${esc(wts[wts.length - 1].kg)} kg</b> on ${esc(shortDate(new Date(wts[wts.length - 1].date + "T12:00")))}.</p>${spark(wts.slice(-26).map(w => +w.kg), [], "Bodyweight over time")}` : `<p class="dim">${wts.length ? "One weigh-in so far." : "No weigh-ins yet."} Weigh in once a week on Today and a line shows here.</p>`}
  </section>` : ""}
  <p class="dim small center">Worked out from the ${esc(P.name)} plan's workouts on this phone.</p>`;
}

function renderMoves() {
  return `<section><h1>Exercise ladders</h1><p class="dim">Each ladder runs from easiest to hardest. The app suggests the next step after two sessions where every set reaches the top of the range. You can also pick a step here.</p></section>
  ${LADDERS.map(l => `<section class="ladder"><h2>${esc(l.focus)} <span class="dim">${esc(l.name)}</span></h2><ol>${l.steps.map((s, i) => `
    <li class="${i === state.steps[l.id] ? "on" : ""}">
      ${Demo.svg(s.demo, "Demo of " + s.n, i !== state.steps[l.id])}
      <div class="ltxt"><b>${esc(s.n)}</b> <span class="dim">${(s.range || l.range).join("–")} ${unitWord(l.id)}</span><p class="cue">${esc(s.cue)}</p></div>
      ${i === state.steps[l.id] ? `<span class="tag">Current</span>` : `<button class="ghost" data-a="setstep" data-l="${l.id}" data-i="${i}">Use</button>`}
    </li>`).join("")}</ol></section>`).join("")}
  <section class="note"><h2>${esc(P.equip[0])}</h2><p>${esc(P.equip[1])}</p></section>`;
}

function renderSkills() {
  return `<section><h1>Skill guides</h1><p class="dim">Step-by-step routes to harder moves. Each step has a test to pass before you move on, so you build up slowly and safely.</p></section>
  <section class="skills-list">${SKILLS.map(s => {
    const at = skills[s.id], n = s.steps.length, st = s.steps[Math.min(at ?? 0, n - 1)];
    const status = at === undefined ? "Not started" : at >= n ? "Done, nice work" : `Step ${at + 1} of ${n}: ${st.n}`;
    return `<button class="skill-card" data-a="skill" data-s="${s.id}">
      ${Demo.svg(s.steps[n - 1].demo, "Demo of " + s.name, true)}
      <span class="stxt"><b>${esc(s.name)}</b><span class="dim">${esc(s.focus)} · ${esc(status)}</span>
      ${at !== undefined ? `<span class="bar" aria-hidden="true"><i style="width:${Math.round(Math.min(at, n) / n * 100)}%"></i></span>` : ""}</span>
    </button>`;
  }).join("")}</section>
  <section class="note"><h2>Slow and steady</h2><ul>
    <li>Practise skills 2 or 3 times a week, straight after your warm-up while you're fresh. Work on one or two skills at a time.</li>
    <li>Stop each set while your form is still clean. Tired reps teach the wrong shape.</li>
    <li>Only move on when you pass the step's test. Each step often takes a few weeks, and that's normal.</li>
    <li>${esc(SKILL_WRISTS)}</li>
    <li>Sharp or joint pain means stop and go back a step. This app gives general guidance, not medical advice.</li>
  </ul></section>
  <section class="note"><h2>Not here yet</h2><p>Muscle-ups, front levers, back levers and pull-up skills need a bar, so they can join when you have one.</p></section>`;
}

function renderSkill() {
  const s = SKILL[openSkill], n = s.steps.length, at = skills[s.id] ?? -1;
  return `<section>
    <button class="link back" data-a="nav" data-v="skills">← All skills</button>
    <p class="kicker">${esc(s.focus)} · ${n} steps</p>
    <h1>${esc(s.name)}</h1>
    <p>${esc(s.sum)}</p>
    <p class="pass"><b>Start when:</b> ${esc(s.start)}</p>
  </section>
  <section class="note"><h2>Keep safe</h2><ul>${s.safety.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
  <section>
    <h2>Steps</h2>
    ${at >= n ? `<div class="done-card"><b>You've finished this guide.</b> <span class="dim">Keep the last step in your training to hold on to it.</span></div>` : ""}
    <ol class="skill-steps">${s.steps.map((st, i) => {
      const on = i === at, link = ladderLink(st);
      return `<li class="${on ? "on" : ""} ${i < at ? "done" : ""}">
        <p class="sn">Step ${i + 1}${i < at ? " · passed" : ""}</p>
        <h3>${esc(st.n)}</h3>
        ${Demo.svg(st.demo, "Demo of " + st.n, !on)}
        <p class="cue">${esc(st.how)}</p>
        ${on ? `<ul class="tips">${st.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        <p class="dim small">Practise: ${esc(st.sets)}</p>
        <p class="pass"><b>Move on when:</b> ${esc(st.pass)}</p>
        ${link ? `<p class="from">Also step ${link.i + 1} of your ${esc(link.l.name)}${state.steps[link.l.id] === link.i ? ", where you are now" : ""}.</p>` : ""}
        <div class="row">${on
          ? `<span class="tag">You're here</span><button data-a="skillpass" data-s="${s.id}">${i === n - 1 ? "I've got it" : "I passed this step"}</button>`
          : `<button class="ghost" data-a="skillstep" data-s="${s.id}" data-i="${i}">${at < 0 ? "Start here" : "Go to this step"}</button>`}</div>
      </li>`;
    }).join("")}</ol>
    ${at >= 0 ? `<p class="center"><button class="link danger" data-a="skillreset" data-s="${s.id}">Clear my progress on this guide</button></p>` : ""}
  </section>`;
}

let installEvt = null;
function renderMore() {
  return `<section><h1>Settings and backup</h1></section>
  <section>
    <h2>Plan</h2>
    <p class="dim">Each plan keeps its own workouts, ladder steps and history on this phone. Switching never mixes them.</p>
    <div class="feels" role="group" aria-label="Plan">${Object.values(PROGRAMS).map(x => `<button class="${x.id === P.id ? "on" : ""}" data-a="plan" data-p="${x.id}">${esc(x.name)}</button>`).join("")}</div>
  </section>
  <section>
    <h2>Rest between sets</h2>
    <div class="feels" role="group" aria-label="Rest time">${P.restOptions.map(s => `<button class="${state.settings.rest === s ? "on" : ""}" data-a="rest" data-s="${s}">${s} s</button>`).join("")}</div>
  </section>
  <section>
    <h2>Install on your phone</h2>
    ${installEvt ? `<button class="big" data-a="install">Install Gym buddy</button>` : `<p>In Chrome on Android, open the ⋮ menu and tap <b>Add to Home screen</b> or <b>Install app</b>. After that it opens like an app and works offline.</p>`}
  </section>
  <section>
    <h2>Back up your data</h2>
    <p class="dim">Everything is saved on this phone only. Clearing Chrome's site data or uninstalling deletes it, so keep a backup now and then.</p>
    <div class="row wrap"><button data-a="download">Download backup file</button><button class="ghost" data-a="copy">Copy backup text</button></div>
    <p id="msg" class="dim small" role="status"></p>
  </section>
  <section>
    <h2>Restore a backup</h2>
    <label for="file" class="dim">Pick a backup file, or paste backup text below.</label>
    <input id="file" type="file" accept=".json,application/json,text/plain">
    <label for="paste" class="sr">Backup text</label>
    <textarea id="paste" rows="3" placeholder="Paste backup text"></textarea>
    <button data-a="restore">Restore from text</button>
  </section>
  <section>
    <h2>Start over</h2>
    <p class="dim">Deletes the ${esc(P.name)} plan's data only.</p>
    <button class="danger-btn" data-a="reset">Delete all ${esc(P.name)} workouts${P.weighIns ? " and weights" : ""}</button>
  </section>
  ${safety()}
  <p class="dim small center">Gym buddy version 5 · ${esc(P.name)} plan · data stays on this device</p>`;
}

function render() {
  const main = $("#main");
  const inWorkout = !!state.active;
  document.body.classList.toggle("working", inWorkout);
  const key = inWorkout && view === "today" ? "workout" : view + (openSkill ? "/" + openSkill : "") + (view === "progress" ? "/" + progTab : "");
  const entering = key !== lastKey; lastKey = key;
  main.classList.remove("enter");
  main.innerHTML = (canSave ? "" : `<p class="banner">This preview can't save between visits. The installed app on your phone keeps everything.</p>`) +
    (inWorkout && view === "today" ? renderWorkout() : { today: renderToday, progress: () => progTab === "history" ? renderHistory() : renderProgress(), moves: renderMoves, skills: openSkill ? renderSkill : renderSkills, more: renderMore }[view]());
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.v === view));
  $("nav").style.setProperty("--i", views.indexOf(view));
  if (entering) { void main.offsetWidth; main.classList.add("enter"); if (key === "today" || key === "progress/dash") countUp(); }
  justLogged = null;
  Demo.run();
  $("#nav-today").textContent = inWorkout ? "Workout" : "Today";
  const wf = $("#wform");
  if (wf) wf.onsubmit = e => {
    e.preventDefault();
    const kg = Math.round(parseFloat($("#kg").value) * 10) / 10;
    if (!(kg > 0)) return;
    const today = ymd(new Date()), wk = weekStart(Date.now());
    state.weights = state.weights.filter(w => weekStart(new Date(w.date + "T12:00").getTime()) !== wk);
    state.weights.push({ date: today, kg });
    state.weights.sort((a, b) => a.date < b.date ? -1 : 1);
    save(); render();
  };
  const f = $("#file");
  if (f) f.onchange = () => { const file = f.files[0]; if (file) file.text().then(restore); };
}

function msg(t) { const m = $("#msg"); if (m) m.textContent = t; }
function backupText() { const c = JSON.parse(JSON.stringify(state)); c.plan = P.id; c.skillSteps = skills; c.exported = new Date().toISOString(); return JSON.stringify(c, null, 1); }
function restore(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { dialog(`<h2>That backup didn't load</h2><p>The text isn't a Gym buddy backup. Check you copied all of it, then try again.</p><button data-a="ok">Close</button>`, () => {}); return; }
  if (!data || !Array.isArray(data.sessions)) { dialog(`<h2>That backup didn't load</h2><p>It has no workouts in it. Pick a file saved from Gym buddy's backup button.</p><button data-a="ok">Close</button>`, () => {}); return; }
  const bp = data.plan && PROGRAMS[data.plan] ? PROGRAMS[data.plan] : P;
  dialog(`<h2>Replace your ${esc(bp.name)} data with this backup?</h2><p>It has ${data.sessions.length} sessions. What's in the ${esc(bp.name)} plan on this phone now will be replaced.</p><div class="row end"><button class="ghost" data-a="no">Keep current data</button><button data-a="yes">Restore backup</button></div>`, a => {
    if (a === "yes") { if (data.plan && PROGRAMS[data.plan] && data.plan !== P.id) switchPlan(data.plan, true); const sk = data.skillSteps; state = normalise(data); delete state.exported; delete state.plan; delete state.skillSteps; save(); if (sk) { skills = cleanSkills(sk); saveSkills(); } go("today"); }
  });
}

function finish() {
  const a = state.active;
  if (!a.sets.length) { state.active = null; save(); render(); return; }
  const session = { id: a.id, day: a.day, start: a.start, end: Date.now(), sets: a.sets.map(({ ex, step, n, val, feel, t }) => ({ ex, step, n, val, feel, t })) };
  state.sessions.push(session);
  state.active = null; timer = null; tick();
  save();
  const ups = levelUps(session);
  burst(innerWidth / 2, innerHeight * 0.45, 48); buzz([30, 40, 60]);
  const summary = `<h2>Workout saved</h2><p>${esc(D[session.day].title)}: ${session.sets.length} sets in ${mins(session.end - session.start)}.</p>`;
  const askUp = i => {
    if (i >= ups.length) { render(); return; }
    const u = ups[i], next = stepOf(u.lid, u.from + 1);
    dialog(`${i === 0 ? summary : ""}<div class="lvl" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M20 70 50 48 80 70"/><path d="M20 50 50 28 80 50"/><path d="M20 30 50 8 80 30"/></svg></div><h2>Ready for the next step?</h2><p>You hit the top of the range on every set of <b>${esc(stepOf(u.lid, u.from).n)}</b> two sessions running. Next on the ladder: <b>${esc(next.n)}</b>, ${rangeOf(u.lid, u.from + 1).join("–")} ${unitWord(u.lid)}.</p><p class="cue">${esc(next.cue)}</p><div class="row end"><button class="ghost" data-a="no">Not yet</button><button data-a="yes">Move up</button></div>`, act => {
      if (act === "yes") { state.steps[u.lid] = u.from + 1; save(); burst(innerWidth / 2, innerHeight * 0.5, 40); buzz(40); }
      setTimeout(() => askUp(i + 1));
    });
  };
  if (ups.length) askUp(0);
  else { render(); dialog(`${summary}<p class="dim">Next time: ${esc(nextDay().name)}, ${esc(nextDay().title)}.</p><div class="row end"><button class="ghost" data-a="share">Share my progress</button><button data-a="ok">Done</button></div>`, a => { if (a === "share") setTimeout(openShare); }); }
}

// ---------- share progress ----------
// Draws a progress card picture from this plan's own stats (nothing else from the phone) and hands it
// to the phone's share sheet. Where a browser can't share files, the picture can be saved or the stats shared as text.
const CARD_BG = { gym: ["#ff6a3d", "#e8431b", "#c22d0e"], tone: ["#e8457f", "#c2185b", "#8e1045"] };
function progressStats() {
  const reps = state.sessions.flatMap(x => x.sets).filter(x => L[x.ex] && L[x.ex].unit === "reps").reduce((a, x) => a + (+x.val || 0), 0);
  const ladders = LADDERS.map(l => ({ l, i: state.steps[l.id] || 0, n: l.steps.length }))
    .sort((a, b) => b.i / (b.n - 1 || 1) - a.i / (a.n - 1 || 1)).slice(0, 4);
  const sk = SKILLS.filter(s => skills[s.id] !== undefined).map(s => ({ s, at: skills[s.id], n: s.steps.length }))
    .sort((a, b) => b.at / b.n - a.at / a.n).slice(0, 2);
  return { total: state.sessions.length, streak: streak(), week: thisWeek(), reps, ladders, sk };
}
function progressText(st) {
  const lines = [`My ${P.name} progress on Gym buddy:`,
    `${st.total} ${st.total === 1 ? "workout" : "workouts"} logged`,
    `${st.streak} ${st.streak === 1 ? "week" : "weeks"} in a row`,
    `${st.week} of ${P.perWeek} sessions this week`,
    `${st.reps} reps done`];
  st.ladders.forEach(x => lines.push(`${x.l.focus}: ${stepOf(x.l.id, x.i).n} (step ${x.i + 1} of ${x.n})`));
  st.sk.forEach(x => lines.push(x.at >= x.n ? `${x.s.name}: done` : `${x.s.name}: step ${x.at + 1} of ${x.n}`));
  return lines.join("\n");
}
function drawCard(st) {
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext && c.getContext("2d");
  if (!g) return null;
  const F = (w, s) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  const bg = CARD_BG[P.id] || CARD_BG.gym, grad = g.createLinearGradient(0, 0, W * 0.6, H);
  grad.addColorStop(0, bg[0]); grad.addColorStop(0.45, bg[1]); grad.addColorStop(1, bg[2]);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.13)"; g.lineWidth = 46; g.lineCap = g.lineJoin = "round";
  [[70, 200], [200, 330]].forEach(([a, b]) => { g.beginPath(); g.moveTo(700, b); g.lineTo(910, a); g.lineTo(1120, b); g.stroke(); });
  const box = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const fit = (t, max) => { t = String(t); if (g.measureText(t).width <= max) return t; while (t.length > 1 && g.measureText(t + "…").width > max) t = t.slice(0, -1); return t.trimEnd() + "…"; };
  const text = (t, x, y, font, color, max, align) => { g.font = font; g.fillStyle = color; g.textAlign = align || "left"; g.fillText(max ? fit(t, max) : t, x, y); };
  const soft = "rgba(255,255,255,.8)";
  text(`GYM BUDDY · ${P.name.toUpperCase()}`, 80, 130, F(800, 32), soft);
  text("My progress", 80, 240, F(900, 104), "#fff");
  text(new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }), 80, 300, F(600, 34), soft);
  const tiles = [[st.total, st.total === 1 ? "workout logged" : "workouts logged"], [st.streak, st.streak === 1 ? "week in a row" : "weeks in a row"],
    [`${st.week}/${P.perWeek}`, "sessions this week"], [st.reps.toLocaleString(), "reps done"]];
  tiles.forEach(([n, label], i) => {
    const x = 80 + (i % 2) * 470, y = 360 + Math.floor(i / 2) * 230;
    box(x, y, 450, 205, 34); g.fillStyle = "rgba(255,255,255,.15)"; g.fill();
    text(n, x + 36, y + 120, F(900, 96), "#fff", 380);
    text(label, x + 36, y + 170, F(700, 32), soft, 380);
  });
  let y = 860;
  const rows = st.ladders.map(x => ({ k: x.l.focus, v: stepOf(x.l.id, x.i).n, f: x.n > 1 ? x.i / (x.n - 1) : 1, s: `${x.i + 1}/${x.n}` }))
    .concat(st.sk.map(x => ({ k: "Skill", v: x.s.name, f: Math.min(x.at, x.n) / x.n, s: x.at >= x.n ? "done" : `${x.at + 1}/${x.n}` })));
  text("Where I'm at", 80, y - 30, F(800, 38), "#fff");
  rows.slice(0, 5).forEach(r => {
    text(r.k, 80, y + 34, F(700, 26), soft, 320);
    g.font = F(700, 32); text(r.v, 420, y + 34, F(700, g.measureText(r.v).width > 480 ? 27 : 32), "#fff", 480);
    text(r.s, W - 80, y + 34, F(800, 28), soft, 90, "right");
    box(420, y + 52, 580, 10, 5); g.fillStyle = "rgba(255,255,255,.22)"; g.fill();
    box(420, y + 52, Math.max(10, 580 * r.f), 10, 5); g.fillStyle = "#fff"; g.fill();
    y += 78;
  });
  text("Tracked with Gym buddy", W / 2, H - 52, F(700, 28), "rgba(255,255,255,.7)", 900, "center");
  return c;
}
let shareUrl = null;
function openShare() {
  const st = progressStats(), txt = progressText(st);
  let canvas = null;
  try { canvas = drawCard(st); } catch (e) {}
  const name = `gym-buddy-${P.id}-progress-${ymd(new Date())}.png`;
  const made = blob => {
    if (!blob) { dialog(`<h2>The picture didn't work here</h2><p>You can still share your progress as text.</p><div class="row end"><button class="ghost" data-a="no">Close</button><button data-a="text">Share as text</button></div>`, a => { if (a === "text") shareText(txt, () => {}); }); return; }
    if (shareUrl) URL.revokeObjectURL(shareUrl);
    shareUrl = URL.createObjectURL(blob);
    const file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
    let files = false;
    try { files = !!(file && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
    const say = t => { const m = $("#share-msg"); if (m) m.textContent = t; };
    dialog(`<h2>Share your progress</h2>
      <img class="share-img" src="${shareUrl}" alt="${esc(txt.replace(/:\n/, ": ").replace(/\n/g, ". "))}">
      <p class="dim small">Only these stats go in the picture. Your full history stays on this phone.</p>
      <div class="share-btns">
        ${files ? `<button data-a="sharepic">Share picture</button>` : ""}
        <button class="${files ? "ghost" : ""}" data-a="savepic">Save picture</button>
        <button class="ghost" data-a="sharetxt">${navigator.share ? "Share as text" : "Copy as text"}</button>
      </div>
      <p id="share-msg" class="dim small" role="status"></p>
      <button class="link" data-a="done">Done</button>`, a => {
      if (a === "done") return;
      if (a === "sharepic") {
        navigator.share({ files: [file], title: "My Gym buddy progress", text: `My ${P.name} progress on Gym buddy` })
          .then(() => say("Shared."), err => { if (err?.name !== "AbortError") say("Sharing didn't work here. Try Save picture, then share it from your gallery."); });
      }
      if (a === "savepic") {
        try { const link = document.createElement("a"); link.href = shareUrl; link.download = name; document.body.appendChild(link); link.click(); link.remove(); say("Picture saved to your downloads."); }
        catch (e) { say("Saving didn't work here. Press and hold the picture to save it."); }
      }
      if (a === "sharetxt") shareText(txt, say);
      return false;
    });
  };
  if (canvas && canvas.toBlob) canvas.toBlob(made, "image/png"); else made(null);
}
function shareText(txt, say) {
  if (navigator.share) { navigator.share({ title: "My Gym buddy progress", text: txt }).then(() => say("Shared."), err => { if (err?.name !== "AbortError") copyText(txt, say); }); return; }
  copyText(txt, say);
}
function copyText(txt, say) {
  if (!navigator.clipboard) { say("Copying didn't work here. Try Save picture instead."); return; }
  navigator.clipboard.writeText(txt).then(() => say("Copied. Paste it into any chat."), () => say("Copying didn't work here. Try Save picture instead."));
}

// ---------- events ----------
document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]");
  if (!b || b.closest("#dlg")) return;
  const a = b.dataset.a, bi = +b.dataset.b;
  if (a === "nav") { location.hash = b.dataset.v; go(b.dataset.v); window.scrollTo(0, 0); return; }
  if (a === "start") {
    const start = () => { state.active = { id: "s" + Date.now().toString(36), day: b.dataset.day, start: Date.now(), sets: [], feel: {} }; save(); view = "today"; location.hash = "today"; render(); window.scrollTo(0, 0); };
    if (state.active) dialog(`<h2>A workout is already open</h2><p>${esc(D[state.active.day].title)} has ${state.active.sets.length} sets logged.</p><div class="row end"><button class="ghost" data-a="no">Go back to it</button><button data-a="yes">Discard it and start</button></div>`, x => { if (x === "yes") start(); else { view = "today"; render(); } });
    else start();
    return;
  }
  if (a === "inc" || a === "dec") { const i = $("#val" + bi); i.value = Math.max(0, (+i.value || 0) + (a === "inc" ? 1 : -1)); return; }
  if (a === "feel") { state.active.feel = state.active.feel || {}; state.active.feel[bi] = b.dataset.f; save(); b.parentNode.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); return; }
  if (a === "log") {
    const [lid] = D[state.active.day].plan[bi];
    const val = Math.max(0, Math.round(+$("#val" + bi).value || 0));
    if (!val) { $("#val" + bi).focus(); return; }
    const feel = state.active.feel?.[bi] || "good";
    state.active.sets.push({ b: bi, ex: lid, step: state.steps[lid], n: stepOf(lid, state.steps[lid]).n, val, feel, t: Date.now() });
    justLogged = { b: bi }; buzz(20);
    if (state.active.sets.filter(x => x.b === bi).length === D[state.active.day].plan[bi][1]) { const r = b.getBoundingClientRect(); setTimeout(() => burst(r.left + r.width / 2, r.top, 18), 50); }
    save();
    if (feel !== "hurt") startRest(state.settings.rest);
    const y = window.scrollY; render(); window.scrollTo(0, y);
    return;
  }
  if (a === "unset") {
    const own = state.active.sets.filter(x => x.b === bi)[+b.dataset.i];
    state.active.sets = state.active.sets.filter(x => x !== own); save();
    const y = window.scrollY; render(); window.scrollTo(0, y); return;
  }
  if (a === "easier" || a === "harder") {
    const lid = b.dataset.l; state.steps[lid] = Math.max(0, Math.min(L[lid].steps.length - 1, state.steps[lid] + (a === "harder" ? 1 : -1))); save();
    const y = window.scrollY; render(); window.scrollTo(0, y); return;
  }
  if (a === "cancel") { dialog(`<h2>Discard this workout?</h2><p>The ${state.active.sets.length} sets you logged today won't be saved.</p><div class="row end"><button class="ghost" data-a="no">Keep going</button><button class="danger-btn" data-a="yes">Discard workout</button></div>`, x => { if (x === "yes") { state.active = null; timer = null; tick(); save(); render(); } }); return; }
  if (a === "finish") { finish(); return; }
  if (a === "share") { openShare(); return; }
  if (a === "delsess") {
    const s = state.sessions.find(x => x.id === b.dataset.id);
    dialog(`<h2>Delete ${esc(fmtDay(s.end || s.start))}, ${esc(D[s.day]?.title || "")}?</h2><p>Its ${s.sets.length} sets are removed from your history. This can't be undone unless you have a backup.</p><div class="row end"><button class="ghost" data-a="no">Keep it</button><button class="danger-btn" data-a="yes">Delete session</button></div>`, x => { if (x === "yes") { state.sessions = state.sessions.filter(y => y !== s); save(); render(); } });
    return;
  }
  if (a === "skill") { location.hash = "skills/" + b.dataset.s; go("skills/" + b.dataset.s); window.scrollTo(0, 0); return; }
  if (a === "skillstep") { skills[b.dataset.s] = +b.dataset.i; saveSkills(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (a === "skillpass") {
    const s = SKILL[b.dataset.s], from = skills[s.id] ?? 0;
    const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 30); buzz(40);
    skills[s.id] = Math.min(s.steps.length, from + 1); saveSkills();
    const y = window.scrollY; render(); window.scrollTo(0, y);
    const nx = s.steps[from + 1];
    dialog(nx ? `<h2>Step ${from + 1} passed</h2><p>Next: <b>${esc(nx.n)}</b>.</p><p class="cue">${esc(nx.how)}</p><p class="pass"><b>Move on when:</b> ${esc(nx.pass)}</p><button data-a="ok">Got it</button>`
      : `<h2>${esc(s.name)}: done</h2><p>You've worked through every step. Keep practising it so you hold on to it.</p><button data-a="ok">Done</button>`, () => {});
    return;
  }
  if (a === "skillreset") { const s = SKILL[b.dataset.s]; dialog(`<h2>Clear your ${esc(s.name)} progress?</h2><p>This only resets where you are in this guide. Your workouts aren't touched.</p><div class="row end"><button class="ghost" data-a="no">Keep it</button><button class="danger-btn" data-a="yes">Clear progress</button></div>`, x => { if (x === "yes") { delete skills[s.id]; saveSkills(); render(); } }); return; }
  if (a === "setstep") { state.steps[b.dataset.l] = +b.dataset.i; save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (a === "plan") { if (b.dataset.p !== P.id) switchPlan(b.dataset.p); return; }
  if (a === "pickplan") { askPlan(); return; }
  if (a === "rest") { state.settings.rest = +b.dataset.s; save(); render(); return; }
  if (a === "install" && installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); return; }
  if (a === "download") {
    try {
      const blob = new Blob([backupText()], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob); link.download = `gym-buddy-${P.id}-backup-${ymd(new Date())}.json`;
      document.body.appendChild(link); link.click(); link.remove();
      msg("Backup file saved to your downloads.");
    } catch (err) { msg("Download didn't work here. Use Copy backup text instead."); }
    return;
  }
  if (a === "copy") { navigator.clipboard.writeText(backupText()).then(() => msg("Backup copied. Paste it somewhere safe, like a note to yourself."), () => msg("Copy didn't work here. Try Download backup file.")); return; }
  if (a === "restore") { const t = $("#paste").value.trim(); if (t) restore(t); else $("#paste").focus(); return; }
  if (a === "reset") { dialog(`<h2>Delete all ${esc(P.name)} workouts?</h2><p>This removes ${state.sessions.length} ${esc(P.name)} sessions${P.weighIns ? ` and ${state.weights.length} weigh-ins` : ""} from this phone and sets its ladders back to step 1. The other plan keeps its data.</p><div class="row end"><button class="ghost" data-a="no">Keep my data</button><button class="danger-btn" data-a="yes">Delete everything</button></div>`, x => { if (x === "yes") { state = blank(); save(); go("today"); } }); return; }
});
$("#rest-add").onclick = () => { if (timer) { timer.end += 15000; timer.total = Math.max(timer.total, timer.end - Date.now()); tick(); } };
$("#rest-skip").onclick = () => { timer = null; tick(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#dlg").hidden) $("#dlg").hidden = true; });
document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
addEventListener("hashchange", () => go(location.hash.slice(1)));
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (view === "more") render(); });

// Switch plans: the current plan's data is already saved under its own key; load the other one.
function switchPlan(id, quiet) {
  if (!PROGRAMS[id]) return;
  save(); timer = null; tick();
  try { localStorage.setItem(PLAN_KEY, id); } catch (e) {}
  usePlan(id); state = load(); skills = loadSkills(); lastKey = "";
  if (!quiet) { go(view === "more" || view === "skills" ? view : "today"); window.scrollTo(0, 0); }
}
function askPlan(first) {
  dialog(`<h2>${first ? "Which plan is this phone for?" : "Switch plan"}</h2>${first ? `<p class="dim">You can switch any time in Settings or from the top bar. Each plan keeps its own workouts.</p>` : ""}
    ${Object.values(PROGRAMS).map(x => `<button class="plan-pick ${x.id === P.id ? "on" : ""}" data-a="pick" data-p="${x.id}"><b>${esc(x.name)}</b> <span>${esc(x.sub)}</span><small>${esc(x.blurb)}</small></button>`).join("")}`,
    (a, b) => { if (a === "pick") { try { localStorage.setItem(PLAN_KEY, b.dataset.p); } catch (e) {} if (b.dataset.p !== P.id) switchPlan(b.dataset.p); } });
}

function start(data) {
  // Phones that used version 1 have data under gymbuddy.v1 and no plan saved: they stay on Calisthenics.
  const saved = data?.plan || storedPlan();
  const first = !saved && !hasData(PROGRAMS.gym.key) && !hasData(PROGRAMS.tone.key);
  usePlan(saved || (hasData(PROGRAMS.tone.key) && !hasData(PROGRAMS.gym.key) ? "tone" : "gym"));
  state = load(data?.plan ? data.state : data);
  skills = loadSkills();
  window.claude?.hot?.snapshot?.(() => ({ plan: P.id, state }));
  go(location.hash.slice(1));
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  try { navigator.storage?.persist?.(); } catch (e) {}
  if (first) askPlan(true);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
