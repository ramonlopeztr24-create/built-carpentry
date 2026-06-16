/* ============================================================
   BUILT CARPENTRY — script.js
   · scroll-driven bookcase assembly (sticky stage)
   · gentle sawdust particles in the hero
   · scroll reveal · nav · quote form → WhatsApp
   ============================================================ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PHONE = "17144124974";

/* ---------- nav ---------- */
const nav = document.getElementById("nav");
const onNav = () => nav.classList.toggle("scrolled", window.scrollY > 28);
window.addEventListener("scroll", onNav, { passive: true });
onNav();

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));


/* ============================================================
   SIGNATURE — scroll-driven bookcase assembly
   The bookcase photos build cumulatively as you scroll through
   the sticky studio section: raw frame → shelves → finished.
   ============================================================ */
const studio = document.getElementById("studio");
const stage = document.getElementById("stage");
const imgs = Array.from(document.querySelectorAll(".stage__img"));
const fill = document.getElementById("stageFill");
const label = document.getElementById("stageLabel");
const STAGES = 5;                                  // 0..5 → 6 photos
const LABELS = ["Raw materials", "Frame joined", "Top shelves fitted", "Dividers set", "Sanded & assembled", "Finished & styled"];

let lastInt = 0, finished = false, ticking = false;

function renderAssembly() {
  ticking = false;
  const rect = studio.getBoundingClientRect();
  const total = rect.height - window.innerHeight;
  let p = total > 0 ? (-rect.top) / total : 0;
  p = Math.max(0, Math.min(1, p));

  const prog = p * STAGES;                          // 0..5 continuous
  const base = Math.floor(prog), frac = prog - base;
  imgs.forEach((im, i) => {
    let o = 0;
    if (i <= base) o = 1;                            // built-up shelves stay solid
    else if (i === base + 1) o = frac;               // next photo fades in on top
    im.style.opacity = o;
  });

  fill.style.width = (p * 100) + "%";
  const si = Math.min(Math.round(prog), STAGES);
  label.textContent = LABELS[si];

  // satisfying "snap into place" when a new shelf locks in
  if (si !== lastInt) {
    lastInt = si;
    if (!reduceMotion) { stage.classList.remove("settle"); void stage.offsetWidth; stage.classList.add("settle"); }
  }
  // varnish shine sweep once it's essentially finished
  if (prog >= 4.6 && !finished) { finished = true; stage.classList.add("finished"); }
  if (prog < 4.4 && finished) { finished = false; stage.classList.remove("finished"); }
}

function onScroll() {
  if (!ticking) { ticking = true; requestAnimationFrame(renderAssembly); }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
renderAssembly();


/* ============================================================
   QUOTE FORM → WhatsApp
   ============================================================ */
const qform = document.getElementById("qform");
qform.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("qName").value.trim();
  const phone = document.getElementById("qPhone").value.trim();
  const type = document.getElementById("qType").value;
  const desc = document.getElementById("qDesc").value.trim();

  const lines = [
    "🪵 Built Carpentry — Quote request",
    "",
    `Name: ${name || "(not given)"}`,
    `Phone: ${phone || "(not given)"}`,
    `Project: ${type}`,
    desc ? `Details: ${desc}` : "",
    "",
    "Looking forward to your estimate!",
  ].filter(Boolean);

  const url = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(lines.join("\n"));
  window.open(url, "_blank");
});


/* ============================================================
   SAWDUST — gentle warm motes drifting in the hero
   ============================================================ */
const canvas = document.getElementById("dust");
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  let w, h, dpr;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const N = Math.min(42, Math.floor(w / 34));
  const make = () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.6 + Math.random() * 1.8,
    vy: 0.12 + Math.random() * 0.4,          // slow drift down
    sway: Math.random() * 6.28,
    swaySp: 0.005 + Math.random() * 0.012,
    a: 0.12 + Math.random() * 0.3,
  });
  const P = Array.from({ length: N }, make);

  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of P) {
      p.y += p.vy; p.sway += p.swaySp; p.x += Math.sin(p.sway) * 0.3;
      if (p.y > h + 8) { Object.assign(p, make(), { y: -8 }); }
      const tw = p.a * (0.6 + Math.sin(p.sway * 2) * 0.4);   // gentle twinkle
      ctx.beginPath();
      ctx.fillStyle = `rgba(220,180,120,${tw})`;
      ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  frame();
}
