/* ============================================================
   EDIT THIS BLOCK TO PERSONALISE THE PAGE
   ============================================================ */
const config = {
  // Her name. Leave "" to show just "Happy Birthday".
  name: "",

  // Powers the countdown (and the age line). year is optional.
  birthday: { month: 9, day: 21, year: 2003 },

  // How many candles to draw on the cake.
  candles: 5,

  hero: "Another trip around the sun, and the whole world is better for it. This little corner of the internet is all yours today.",

  memoriesNote: "Six of them, picked at random. There are hundreds more competing for the spot.",

  // Replace `image` with a path like "photos/beach.jpg" to use a real photo.
  memories: [
    { title: "The first road trip", text: "Wrong turns, right company.", image: "" },
    { title: "That 2 a.m. call", text: "You answered on the first ring.", image: "" },
    { title: "Kitchen disaster", text: "The pasta was bad. The evening was not.", image: "" },
    { title: "Beach, off-season", text: "Windy, freezing, perfect.", image: "" },
    { title: "Last year's candles", text: "You blew them out twice, just to be sure.", image: "" },
    { title: "An ordinary Tuesday", text: "Coffee, couch, a whole afternoon of nothing.", image: "" },
  ],

  wishes: [
    { from: "Me", text: "You make ordinary days feel like celebrations. Here's to a year as warm as you are." },
    { from: "All of us", text: "May this year be gentle with you, and loud with good news." },
    { from: "Same time next year", text: "I'm already planning the cake. Start saving room." },
  ],

  letter: {
    greeting: "Dear you,",
    paragraphs: [
      "Every year I think I'll run out of things to say, and every year I'm wrong. There is always more: the way you remember small details about people, the way you laugh a half second before the joke lands, the way a bad day gets shorter just because you're in it.",
      "So here is the plain version, without the fancy words: I'm glad you were born. I'm glad I get to know you. And I'm glad today exists, mostly because it means you do.",
      "Have a slow morning. Eat the cake first. Let people be kind to you without deflecting it for once. You've earned every bit of it.",
    ],
    signature: "— with love, always",
  },
};
/* ============================================================ */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- text ---------- */
function setName() {
  document.title = config.name ? `Happy Birthday, ${config.name}` : "Happy Birthday";
  const nameEl = document.getElementById("hero-name");
  nameEl.textContent = config.name ? `for ${config.name}` : "";
  nameEl.hidden = !config.name;
  document.getElementById("hero-sub").textContent = config.hero;
  document.getElementById("memories-note").textContent = config.memoriesNote;

  const greeting = document.querySelector(".letter-greeting");
  greeting.textContent = config.name ? `Dear ${config.name},` : config.letter.greeting;

  const body = document.getElementById("letter-body");
  body.innerHTML = "";
  config.letter.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    body.appendChild(p);
  });
  document.getElementById("letter-signature").textContent = config.letter.signature;
  document.getElementById("year").textContent = new Date().getFullYear();
}

/* ---------- countdown ---------- */
function nextBirthday() {
  const now = new Date();
  const { month, day } = config.birthday;
  const target = new Date(now.getFullYear(), month - 1, day, 0, 0, 0, 0);
  if (target < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    target.setFullYear(target.getFullYear() + 1);
  }
  return target;
}

function isBirthdayToday() {
  const now = new Date();
  return now.getMonth() === config.birthday.month - 1 && now.getDate() === config.birthday.day;
}

function startCountdown() {
  const nums = {
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]'),
  };

  const tick = () => {
    if (isBirthdayToday()) {
      Object.values(nums).forEach((el) => (el.textContent = "00"));
      document.getElementById("celebrate").hidden = false;
      document.getElementById("countdown-note").textContent =
        config.birthday.year && config.birthday.year > 1900
          ? `Turning ${new Date().getFullYear() - config.birthday.year}. Not that anyone's counting.`
          : "It only comes around once a year. Make it count.";
      return;
    }

    const diff = Math.max(0, nextBirthday() - new Date());
    const totalSeconds = Math.floor(diff / 1000);
    const pad = (n) => String(n).padStart(2, "0");

    nums.days.textContent = pad(Math.floor(totalSeconds / 86400));
    nums.hours.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
    nums.minutes.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
    nums.seconds.textContent = pad(totalSeconds % 60);
  };

  tick();
  setInterval(tick, 1000);
}

/* ---------- cake ---------- */
function buildCake() {
  const wrap = document.getElementById("candles");
  const status = document.getElementById("cake-status");
  const relight = document.getElementById("relight");
  const count = Math.max(1, Math.min(12, config.candles || 5));

  const makeCandles = () => {
    wrap.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle";
      btn.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      const flame = document.createElement("span");
      flame.className = "flame";
      btn.appendChild(flame);
      wrap.appendChild(btn);
    }
    status.textContent = "Tap a flame to blow out a candle.";
    status.classList.remove("is-done");
    relight.hidden = true;
  };

  wrap.addEventListener("click", (event) => {
    const candle = event.target.closest(".candle");
    if (!candle || candle.classList.contains("is-out")) return;

    candle.classList.add("is-out");
    candle.setAttribute("aria-label", "Candle blown out");
    burst(28, candle.getBoundingClientRect());

    const remaining = wrap.querySelectorAll(".candle:not(.is-out)").length;
    if (remaining === 0) {
      status.textContent = "Wish made. I hope it finds you. ✨";
      status.classList.add("is-done");
      relight.hidden = false;
      burst(160);
    } else {
      status.textContent = `${remaining} candle${remaining === 1 ? "" : "s"} to go.`;
    }
  });

  relight.addEventListener("click", () => {
    makeCandles();
    status.textContent = "Relit. Go on, try again.";
  });

  makeCandles();
}

/* ---------- memories + wishes ---------- */
function renderMemories() {
  const grid = document.getElementById("gallery");
  grid.innerHTML = "";

  config.memories.forEach((memory, index) => {
    const card = document.createElement("figure");
    card.className = `memory m-${index % 6}`;
    card.style.margin = "0";

    if (memory.image) {
      const img = document.createElement("img");
      img.src = memory.image;
      img.alt = memory.title;
      img.loading = "lazy";
      card.appendChild(img);
    }

    const caption = document.createElement("figcaption");
    caption.className = "memory-caption";

    const title = document.createElement("p");
    title.className = "memory-title";
    title.textContent = memory.title;

    const text = document.createElement("p");
    text.className = "memory-text";
    text.textContent = memory.text;

    caption.append(title, text);
    card.appendChild(caption);
    grid.appendChild(card);
  });
}

function renderWishes() {
  const list = document.getElementById("wishes-list");
  list.innerHTML = "";

  config.wishes.forEach((wish) => {
    const card = document.createElement("article");
    card.className = "wish";

    const text = document.createElement("p");
    text.className = "wish-text";
    text.textContent = wish.text;

    const from = document.createElement("p");
    from.className = "wish-from";
    from.textContent = wish.from;

    card.append(text, from);
    list.appendChild(card);
  });
}

/* ---------- confetti ---------- */
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
const colors = ["#d8426a", "#d8a24a", "#ffd6df", "#8f74c4", "#58a99a", "#e07a4f"];
let particles = [];
let rafId = null;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function burst(count, rect) {
  if (reducedMotion) return;

  const w = window.innerWidth;
  const originX = rect ? rect.left + rect.width / 2 : w / 2;
  const originY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.42;

  for (let i = 0; i < count; i++) {
    particles.push({
      x: originX,
      y: originY,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 9 - 2,
      size: 4 + Math.random() * 6,
      color: colors[(Math.random() * colors.length) | 0],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      life: 1,
    });
  }

  if (!rafId) rafId = requestAnimationFrame(draw);
}

function draw() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((p) => p.life > 0 && p.y < window.innerHeight + 60);

  particles.forEach((p) => {
    p.vy += 0.18;
    p.vx *= 0.995;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.spin;
    p.life -= 0.004;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  });

  if (particles.length) {
    rafId = requestAnimationFrame(draw);
  } else {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    rafId = null;
  }
}

/* ---------- reveal on scroll ---------- */
function setupReveal() {
  const targets = document.querySelectorAll(".section h2, .section-note, .countdown, .gallery, .wishes, .letter, .cake-wrap");
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------- boot ---------- */
setName();
renderMemories();
renderWishes();
startCountdown();
buildCake();
setupReveal();
sizeCanvas();
window.addEventListener("resize", sizeCanvas);

if (!reducedMotion) {
  window.addEventListener("load", () => burst(90));
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", () => burst(40));
  });
}
