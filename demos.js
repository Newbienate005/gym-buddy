// Silhouette demos: original side-view figures drawn from a few key poses.
// Each key gives the shoulder point s, the torso angle t (hip to shoulder, degrees, 0 = right, 90 = down)
// and targets for hands (h1 near, h2 far) and feet (f1 near, f2 far). Limbs reach their targets with two-joint IK.
const DEMO_SIZE = { w: 200, h: 120, floor: 110 };
const BODY = { torso: 34, neck: 12, head: 8, thigh: 24, shin: 24, upper: 18, fore: 17 };

// Props: table(x1,x2,top), bed(x1,x2,top), chair(x1,x2,seat,back side), frame(x), towel (drawn hand to foot),
// door(x,y): a closed door edge with the towel drawn from the hand to the knot at (x,y)
// pk(): a straight body from the foot at an angle (degrees above level), so planks never sag.
function pk(foot, elev, hand, more) {
  const L = BODY.torso + BODY.thigh + BODY.shin, a = elev * Math.PI / 180;
  return Object.assign({ s: [foot[0] + Math.cos(a) * L, foot[1] - Math.sin(a) * L], t: -elev, h1: hand, f1: foot }, more || {});
}
const DEMOS = {
  pushInc: { props: [["bed", 108, 190, 84]], bend: { arm: 1, leg: -1 }, keys: [pk([50, 107], 43, [120, 84]), pk([50, 107], 26, [118, 84])] },
  pushFull: { props: [], bend: { arm: 1, leg: -1 }, keys: [pk([40, 107], 25, [122, 107]), pk([40, 107], 9, [122, 107])] },
  pushDec: { props: [["chair", 18, 50, 66, "l"]], bend: { arm: 1, leg: -1 }, keys: [pk([38, 64], -4, [119, 107]), pk([38, 64], -21, [119, 107])] },
  pushArcher: { props: [], bend: { arm: 1, leg: -1 }, keys: [pk([40, 107], 25, [122, 107], { h2: [150, 107] }), pk([40, 107], 9, [122, 107], { h2: [150, 107] })] },
  pushDiamond: { props: [], bend: { arm: 1, leg: -1 }, keys: [pk([38, 107], 25, [116, 107]), pk([38, 107], 9, [116, 107])] },
  benchDip: { props: [["chair", 22, 58, 76, "l"]], bend: { arm: 1, leg: -1 }, keys: [
    { s: [58, 41], t: -88, h1: [56, 76], f1: [88, 107] },
    { s: [61, 58], t: -86, h1: [56, 76], f1: [88, 107] }] },
  benchDipStraight: { props: [["chair", 22, 58, 76, "l"]], bend: { arm: 1, leg: -1 }, keys: [
    { s: [58, 41], t: -84, h1: [56, 76], f1: [124, 107] },
    { s: [62, 58], t: -80, h1: [56, 76], f1: [124, 107] }] },
  chairDip: { props: [["chair", 86, 116, 60, "r"]], bend: { arm: 1, leg: 1 }, keys: [
    { s: [100, 26], t: -90, h1: [100, 60], f1: [84, 92] },
    { s: [103, 45], t: -84, h1: [100, 60], f1: [86, 104] }] },
  rowBent: { props: [["table", 96, 168, 38]], bend: { arm: 1, leg: -1 }, keys: [
    { s: [126, 74], t: -15, h1: [130, 40], f1: [66, 107] },
    { s: [122, 50], t: -30, h1: [130, 40], f1: [66, 107] }] },
  rowStraight: { props: [["table", 96, 168, 38]], bend: { arm: 1, leg: -1 }, keys: [pk([50, 107], 22, [130, 40]), pk([50, 107], 41, [130, 40])] },
  rowFeetUp: { props: [["table", 96, 168, 38], ["chair", 14, 46, 72, "l"]], bend: { arm: 1, leg: -1 }, keys: [pk([40, 70], -4, [130, 40]), pk([40, 70], 13, [130, 40])] },
  rowOneArm: { props: [["table", 96, 168, 38]], bend: { arm: 1, leg: -1 }, keys: [pk([50, 107], 22, [130, 40], { h2: [112, 84] }), pk([50, 107], 41, [130, 40], { h2: [98, 64] })] },
  towelCurl: { props: [["towel"]], bend: { arm: -1, leg: 1 }, keys: [
    { s: [100, 25], t: -90, h1: [104, 59], f1: [104, 107], f2: [98, 107] },
    { s: [100, 25], t: -90, h1: [112, 30], f1: [104, 107], f2: [98, 107] }] },
  squat: { props: [], bend: { arm: -1, leg: -1 }, keys: [
    { s: [100, 25], t: -90, h1: [134, 30], f1: [104, 107] },
    { s: [97, 55], t: -60, h1: [131, 56], f1: [104, 107] }] },
  splitSquat: { props: [], bend: { arm: 1, leg: -1 }, keys: [
    { s: [99, 28], t: -88, h1: [101, 62], f1: [122, 107], f2: [72, 106] },
    { s: [97, 48], t: -88, h1: [99, 82], f1: [122, 107], f2: [72, 106] }] },
  bulgarian: { props: [["chair", 26, 60, 74, "l"]], bend: { arm: 1, leg: -1 }, keys: [
    { s: [96, 28], t: -86, h1: [98, 62], f1: [118, 107], f2: [56, 72] },
    { s: [98, 51], t: -78, h1: [100, 84], f1: [118, 107], f2: [56, 72] }] },
  pistolAssist: { props: [["chair", 44, 80, 80, "l"], ["frame", 150]], bend: { arm: 1, leg: -1 }, keys: [
    { s: [104, 25], t: -90, h1: [146, 48], f1: [108, 107], f2: [124, 100] },
    { s: [98, 52], t: -62, h1: [146, 62], f1: [108, 107], f2: [130, 74] }] },
  pistol: { props: [["chair", 44, 80, 80, "l"]], bend: { arm: -1, leg: -1 }, keys: [
    { s: [104, 25], t: -90, h1: [137, 32], f1: [108, 107], f2: [124, 100] },
    { s: [98, 52], t: -62, h1: [132, 58], f1: [108, 107], f2: [130, 74] }] },
  deadBug: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [104, 100], t: 0, h1: [106, 66], h2: [102, 66], f1: [48, 78], f2: [46, 76] },
    { s: [104, 100], t: 0, h1: [138, 94], h2: [102, 66], f1: [48, 78], f2: [24, 96] }] },
  legRaiseBent: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [104, 100], t: 0, h1: [70, 104], f1: [40, 106] },
    { s: [104, 100], t: 0, h1: [70, 104], f1: [62, 70] }] },
  legRaiseStraight: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [104, 100], t: 0, h1: [70, 104], f1: [22, 98] },
    { s: [104, 100], t: 0, h1: [70, 104], f1: [74, 52] }] },
  plank: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [pk([40, 107], 12.7, [137, 107]), pk([40, 107], 13.4, [137, 107])] },
  hollowTuck: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [113, 95], t: -15, h1: [88, 72], f1: [62, 86] },
    { s: [113, 94], t: -17, h1: [88, 71], f1: [62, 85] }] },
  hollow: { props: [], bend: { arm: 1, leg: -1 }, keys: [
    { s: [113, 95], t: -15, h1: [146, 84], f1: [34, 94] },
    { s: [113, 94], t: -17, h1: [146, 83], f1: [34, 93] }] },
  lsit: { props: [["chair", 86, 116, 72, "r"]], bend: { arm: -1, leg: -1 }, keys: [
    { s: [100, 37], t: -90, h1: [100, 72], f1: [124, 72] },
    { s: [100, 36], t: -90, h1: [100, 72], f1: [125, 70] }] }
};

// Toning moves. pkK(): a straight body from the knee (knee push-ups, knee planks), feet lifted behind.
function pkK(knee, elev, hand, more) {
  const L = BODY.torso + BODY.thigh, a = elev * Math.PI / 180;
  return Object.assign({ s: [knee[0] + Math.cos(a) * L, knee[1] - Math.sin(a) * L], t: -elev, h1: hand, f1: [knee[0] - 19, knee[1] - 15] }, more || {});
}
Object.assign(DEMOS, {
  wallPush: { props: [["frame", 142]], bend: { arm: 1, leg: -1 }, keys: [pk([66, 107], 61, [139, 46]), pk([66, 107], 53, [139, 46])] },
  kneePush: { props: [], bend: { arm: 1, leg: -1 }, keys: [pkK([66, 107], 30, [126, 107]), pkK([66, 107], 12, [126, 107])] },
  kneePlank: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [pkK([70, 107], 15, [144, 107]), pkK([70, 107], 15.6, [144, 107])] },
  chairSquat: { props: [["chair", 54, 86, 86, "l"]], bend: { arm: -1, leg: -1 }, keys: [
    { s: [100, 25], t: -90, h1: [134, 30], f1: [104, 107] },
    { s: [97, 55], t: -60, h1: [131, 56], f1: [104, 107] }] },
  bridge: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [118, 99], t: 0, h1: [85, 105], f1: [62, 107] },
    { s: [118, 97], t: 30, h1: [86, 106], f1: [62, 107] }] },
  bridgeSingle: { props: [], bend: { arm: 1, leg: 1 }, keys: [
    { s: [118, 99], t: 0, h1: [85, 105], f1: [62, 107], f2: [54, 62] },
    { s: [118, 97], t: 30, h1: [86, 106], f1: [62, 107], f2: [48, 52] }] },
  hipThrust: { props: [["chair", 120, 152, 80, "r"]], bend: { arm: -1, leg: 1 }, keys: [
    { s: [124, 76], t: -38, h1: [101, 90], f1: [70, 107] },
    { s: [124, 76], t: 0, h1: [96, 72], f1: [70, 107] }] },
  hipThrustSingle: { props: [["chair", 120, 152, 80, "r"]], bend: { arm: -1, leg: 1 }, keys: [
    { s: [124, 76], t: -38, h1: [101, 90], f1: [70, 107], f2: [64, 60] },
    { s: [124, 76], t: 0, h1: [96, 72], f1: [70, 107], f2: [48, 52] }] },
  backExt: { props: [], bend: { arm: -1, leg: -1 }, keys: [
    { s: [118, 101], t: 0, h1: [84, 102], f1: [36, 105] },
    { s: [116.3, 90.5], t: -18, h1: [83, 93], f1: [36, 105] }] }
});

// No-table moves: towel rows on a closed door, and side planks for the obliques.
// toward(): a hand point d units from the shoulder toward the towel knot.
function toward(s, knot, d) { const dx = knot[0] - s[0], dy = knot[1] - s[1], m = Math.hypot(dx, dy); return [s[0] + dx / m * d, s[1] + dy / m * d]; }
function lean(foot, elev, knot, reach, more) { const k = pk(foot, elev, [0, 0], more); k.h1 = toward(k.s, knot, reach); return k; }
const KNOT = [152, 52];
Object.assign(DEMOS, {
  doorRow: { props: [["door", ...KNOT]], bend: { arm: 1, leg: -1 }, keys: [lean([122, 107], 117, KNOT, 34.9), lean([122, 107], 104, KNOT, 15)] },
  doorRowLow: { props: [["door", ...KNOT]], bend: { arm: 1, leg: -1 }, keys: [lean([136, 107], 129, KNOT, 34.9), lean([136, 107], 112, KNOT, 15)] },
  doorCurl: { props: [["door", ...KNOT]], bend: { arm: -1, leg: -1 }, keys: [lean([136, 107], 129, KNOT, 34.9), lean([136, 107], 121, [150, -20], 14)] },
  sidePlankKnee: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [pkK([70, 107], 15, [144, 107], { h2: [128, 56] }), pkK([70, 107], 15.6, [144, 107], { h2: [128, 55] })] },
  sidePlank: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [pk([40, 107], 12.7, [137, 107], { h2: [124, 56] }), pk([40, 107], 13.4, [137, 107], { h2: [124, 55] })] },
  sidePlankLeg: { props: [], bend: { arm: -1, leg: -1 }, hold: 0, keys: [pk([40, 107], 12.7, [137, 107], { h2: [124, 56], f2: [44, 82] }), pk([40, 107], 13.4, [137, 107], { h2: [124, 55], f2: [44, 81] })] }
});
DEMOS.doorRowOne = { props: [["door", ...KNOT]], bend: { arm: 1, leg: -1 }, keys: DEMOS.doorRow.keys.map(k => Object.assign({}, k, { h2: [k.s[0] + 7, k.s[1] + 12] })) };
const STAND = { s: [100, 25], t: -90, h1: [101, 60], f1: [102, 107] };
const CROUCH = { s: [116, 70], t: -40, h1: [122, 107], f1: [102, 107] };
const JUMP = { s: [100, 17], t: -90, h1: [122, -8], f1: [102, 99] };
DEMOS.burpeeStep = { props: [], bend: { arm: 1, leg: -1 }, loop: "cycle", hold: 2, keys: [STAND, CROUCH, pk([44, 107], 25, [126, 107]), CROUCH] };
DEMOS.burpee = { props: [], bend: { arm: 1, leg: -1 }, loop: "cycle", hold: 2, keys: [STAND, CROUCH, pk([44, 107], 25, [126, 107]), CROUCH, JUMP] };
DEMOS.burpeePush = { props: [], bend: { arm: 1, leg: -1 }, loop: "cycle", hold: 2, keys: [STAND, CROUCH, pk([44, 107], 25, [126, 107]), pk([44, 107], 9, [126, 107]), pk([44, 107], 25, [126, 107]), CROUCH, JUMP] };

const Demo = (() => {
  const rad = d => d * Math.PI / 180;
  const dir = (a, l) => [Math.cos(rad(a)) * l, Math.sin(rad(a)) * l];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const lerp = (a, b, k) => a + (b - a) * k;
  const lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  function ik(p, target, l1, l2, bend) {
    const dx = target[0] - p[0], dy = target[1] - p[1];
    const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy)));
    const base = Math.atan2(dy, dx);
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const mid = [p[0] + Math.cos(base + bend * a) * l1, p[1] + Math.sin(base + bend * a) * l1];
    const end = [mid[0] + (target[0] - mid[0]) / Math.hypot(target[0] - mid[0], target[1] - mid[1]) * l2, mid[1] + (target[1] - mid[1]) / Math.hypot(target[0] - mid[0], target[1] - mid[1]) * l2];
    return [mid, end];
  }
  function fill(k) {
    return { s: k.s, t: k.t, h1: k.h1, h2: k.h2 || [k.h1[0] - 3, k.h1[1]], f1: k.f1, f2: k.f2 || [k.f1[0] - 4, k.f1[1]] };
  }
  function pose(demo, time) {
    const keys = demo.keys.map(fill), n = keys.length;
    let a, b, k;
    if (time === null) { a = b = keys[demo.hold ?? (n - 1)]; k = 0; }
    else if (demo.loop === "cycle") {
      const seg = 750, i = Math.floor(time / seg) % n; a = keys[i]; b = keys[(i + 1) % n];
      k = (time % seg) / seg;
    } else {
      const per = 2600, x = (time % per) / per; a = keys[0]; b = keys[1];
      k = x < 0.42 ? x / 0.42 : x < 0.5 ? 1 : x < 0.92 ? 1 - (x - 0.5) / 0.42 : 0;
    }
    k = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const s = lp(a.s, b.s, k), t = lerp(a.t, b.t, k);
    const hip = add(s, dir(t + 180, BODY.torso)), head = add(s, dir(t, BODY.neck));
    const arm = (h, bend) => ik(s, h, BODY.upper, BODY.fore, bend);
    const leg = (f, bend) => ik(hip, f, BODY.thigh, BODY.shin, bend);
    return { s, hip, head, t,
      a1: arm(lp(a.h1, b.h1, k), demo.bend.arm), a2: arm(lp(a.h2, b.h2, k), demo.bend.arm),
      l1: leg(lp(a.f1, b.f1, k), demo.bend.leg), l2: leg(lp(a.f2, b.f2, k), demo.bend.leg) };
  }
  const f = p => p[0].toFixed(1) + " " + p[1].toFixed(1);
  const line = (...pts) => "M" + pts.map(f).join("L");
  function props(demo) {
    const F = DEMO_SIZE.floor;
    return demo.props.map(p => {
      if (p[0] === "table") return `<path d="M${p[1]} ${p[3]}H${p[2]}M${p[1] + 6} ${p[3]}V${F}M${p[2] - 6} ${p[3]}V${F}"/>`;
      if (p[0] === "chair") { const back = p[4] === "l" ? p[1] : p[2]; return `<path d="M${p[1]} ${p[3]}H${p[2]}M${p[1] + 3} ${p[3]}V${F}M${p[2] - 3} ${p[3]}V${F}M${back} ${p[3]}V${p[3] - 30}"/>`; }
      if (p[0] === "bed") return `<path d="M${p[1]} ${p[3]}H${p[2]}V${p[3] + 9}H${p[1]}ZM${p[1] + 5} ${p[3] + 9}V${F}M${p[2] - 5} ${p[3] + 9}V${F}"/>`;
      if (p[0] === "door") return `<path d="M${p[1] + 3} ${F}V6"/><path d="M${p[1]} ${p[2] - 3}v6"/>`;
      if (p[0] === "frame") return `<path d="M${p[1]} ${F}V${(demo.vb ? demo.vb[1] : 0) + 8}"/>`;
      if (p[0] === "box") return `<path d="M${p[1]} ${F}V${p[3]}H${p[2]}V${F}"/>`;
      if (p[0] === "pad") return `<path d="M${p[1]} ${F - 2}H${p[2]}"/>`;
      return "";
    }).join("");
  }
  function svg(id, label, still) {
    const d = DEMOS[id]; if (!d) return "";
    const vb = (d.vb || [0, 0, DEMO_SIZE.w, DEMO_SIZE.h]).join(" ");
    return `<svg class="demo${still ? " still" : ""}" data-demo="${id}" viewBox="${vb}" role="img" aria-label="${String(label).replace(/[&<>"]/g, "")}">
      <path class="floor" d="M6 ${DEMO_SIZE.floor + 1}H194"/><g class="props">${props(d)}</g>
      <path class="towel" d=""/><path class="far" d=""/><path class="fig" d=""/><circle class="head" r="${BODY.head}"/></svg>`;
  }
  function draw(el, time) {
    const d = DEMOS[el.dataset.demo]; if (!d) return;
    const p = pose(d, time);
    el.querySelector(".far").setAttribute("d", line(p.s, ...p.a2) + line(p.hip, ...p.l2));
    el.querySelector(".fig").setAttribute("d", line(p.hip, p.s) + line(p.hip, ...p.l1) + line(p.s, ...p.a1));
    const h = el.querySelector(".head"); h.setAttribute("cx", p.head[0].toFixed(1)); h.setAttribute("cy", p.head[1].toFixed(1));
    const tw = el.querySelector(".towel");
    const door = d.props.find(x => x[0] === "door");
    tw.setAttribute("d", d.props.some(x => x[0] === "towel") ? line(p.a1[1], p.l1[1]) : door ? line(p.a1[1], [door[1], door[2]]) : "");
  }
  let raf = 0;
  function run() {
    cancelAnimationFrame(raf);
    const els = [...document.querySelectorAll("svg.demo")];
    const still = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    els.forEach(el => draw(el, el.classList.contains("still") || still ? null : 0));
    if (still || !els.some(el => !el.classList.contains("still"))) return;
    const t0 = performance.now();
    const loop = now => {
      if (!document.body.contains(els[0])) return;
      els.forEach(el => { if (!el.classList.contains("still")) draw(el, now - t0); });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  return { svg, run, pose };
})();
if (typeof module !== "undefined") module.exports = { DEMOS, Demo };
