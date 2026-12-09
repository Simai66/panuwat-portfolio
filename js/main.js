// =====================================================
// main.js — สคริปต์ของเว็บพอร์ต
//
// ส่วน A (vanilla JS ล้วน — ทำงานเสมอ):
//   1. เมนูมือถือ  2. navbar เปลี่ยนพื้นหลังตอน scroll
//   3. ไฮไลต์เมนูตาม section  4. ปุ่ม to-top + ปีใน footer
//
// ส่วน B (Motion — ทีมเดียวกับ Framer Motion รุ่น vanilla):
//   5. Hero stagger ตอนเปิดหน้า  6. section fade+slide ครั้งแรก
//   7. Skills stagger  8. ภาพเปิดหน้า scale-in
//
// กฎ timing: duration 0.4–0.7s / stagger 0.08–0.15s / easeOut
// ถ้าเปิด prefers-reduced-motion หรือโหลด Motion ไม่ได้
// → ข้าม animation ทั้งหมด เนื้อหายังแสดงครบเหมือนเดิม
// =====================================================

// ---------- ตั้งค่ากลาง ----------
const EASE = [0.22, 1, 0.36, 1]; // easeOut นุ่มๆ (ไม่เด้ง)
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = motionPreference.matches;
const hasMotion = typeof window.Motion !== "undefined" && !reducedMotion;

const themeToggle = document.getElementById("themeToggle");
const themePreference = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme;

try {
  savedTheme = localStorage.getItem("portfolio-theme");
} catch {
  // The theme still works when storage is unavailable.
}

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(dark));
}

applyTheme(savedTheme ? savedTheme === "dark" : themePreference.matches);

themeToggle.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  applyTheme(dark);
  try {
    localStorage.setItem("portfolio-theme", dark ? "dark" : "light");
  } catch {
    // Keep the selected theme for this page.
  }
});

const heroArt = document.getElementById("heroArt");
const heroCharacter = heroArt.querySelector(".hero-character");
const heroFeedback = document.getElementById("heroFeedback");
const orbitSvg = heroArt.querySelector("svg");
let orbitStarted = false;

function updateOrbits() {
  if (!motionPreference.matches) {
    orbitSvg.unpauseAnimations();
    if (!orbitStarted) {
      orbitSvg.querySelectorAll("animateMotion").forEach((orbit) => orbit.beginElement());
      orbitStarted = true;
    }
  } else {
    orbitSvg.pauseAnimations();
  }
}

motionPreference.addEventListener("change", updateOrbits);
updateOrbits();

const heroMessages = [
  "เจอบั๊กอีกแล้ว!",
  "เซนเซอร์พังอีกแล้ว!",
  "เมื่อกี้ยังรันได้อยู่เลย",
  "MQTT เงียบกริบ",
  "ESP32 หลุด Wi-Fi",
  "แดชบอร์ดไม่อัปเดต",
  "สายจัมเปอร์หลุดเฉย",
  "พอร์ต USB หายไปไหน",
  "บอร์ดรีบูตเองเฉย",
  "ลืมต่อ GND",
  "ไฟเข้า แต่บอร์ดนิ่ง",
  "อ่านค่าได้ศูนย์หมด",
  "ปั๊มทำงานเองเฉย",
  "แบตหมดกลางเดโม",
  "ส่ง MQTT ผิด topic",
  "กด Deploy ผิด branch",
  "ใช้ได้แค่บนเครื่องผม",
  "API ตอบ 404 อีกแล้ว",
  "Build ผ่าน แต่หน้าเว็บขาว",
  "แก้บั๊กหนึ่ง แถมอีกสอง",
];

heroArt.addEventListener("click", () => {
  const message = document.createElement("span");
  const choices = heroMessages.filter((text) => text !== heroFeedback.textContent);
  message.textContent = choices[Math.floor(Math.random() * choices.length)];
  heroFeedback.replaceChildren(message);
  if (motionPreference.matches) return;

  heroCharacter.getAnimations().forEach((animation) => animation.cancel());
  heroCharacter.animate([
    { transform: "scale(0.94, 0.88)", offset: 0 },
    { transform: "translateY(-12px) scale(1.04, 1.08)", offset: 0.32 },
    { transform: "scale(1.03, 0.96)", offset: 0.68 },
    { transform: "none" },
  ], { duration: 520, easing: "cubic-bezier(.2, .8, .2, 1)" });
});

// ---------- 1. เมนูมือถือ ----------
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

function setMenuOpen(open) {
  navLinks.classList.toggle("open", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
}

hamburger.addEventListener("click", () => {
  setMenuOpen(!navLinks.classList.contains("open"));
});

hamburger.closest("header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) {
    setMenuOpen(false);
    hamburger.focus();
  }
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    if (!navLinks.classList.contains("open")) return;

    const section = document.getElementById(link.hash.slice(1));
    setMenuOpen(false);
    section?.focus({ preventScroll: true });
  });
});

// ---------- 2 + 3 + 4. scroll: navbar / เมนู active / ปุ่ม top ----------
const navbar = document.getElementById("navbar");
const sections = document.querySelectorAll(".portfolio-content section[id]");
const navItems = document.querySelectorAll(".nav-link");
const toTop = document.getElementById("toTop");

function updateNavigation() {
  const y = window.scrollY;

  navbar.classList.toggle("scrolled", y > 10); // พื้นหลังเปลี่ยนนุ่มๆ ด้วย CSS transition

  let current = "home";
  sections.forEach((sec) => {
    if (sec.getBoundingClientRect().top <= navbar.offsetHeight + 24) current = sec.id;
  });
  if (y + window.innerHeight >= document.documentElement.scrollHeight - 1) {
    current = sections[sections.length - 1].id;
  }
  navItems.forEach((item) => {
    if (item.hash === "#" + current) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  });

  toTop.classList.toggle("show", y > 500);
}

window.addEventListener("scroll", updateNavigation, { passive: true });
updateNavigation();

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.getElementById("year").textContent = new Date().getFullYear();

// =====================================================
// ส่วน B — Animation ด้วย Motion (เล่นเฉพาะครั้งแรก)
// =====================================================
if (hasMotion) {
  const { animate, stagger } = window.Motion;

  // ซ่อน element ไว้ก่อน (ทำใน JS เพื่อให้ไม่มี-JS/CDN-พังก็ยังเห็นเนื้อหา)
  const hide = (els) => els.forEach((el) => { el.style.opacity = "0"; });
  const fadeUp = (els, extra = {}) =>
    animate(
      els,
      { opacity: [0, 1], y: [24, 0] },
      { duration: 0.6, ease: EASE, ...extra }
    );

  // ---------- 5. Hero: stagger ทีละบรรทัดตอนเปิดหน้า ----------
  const heroItems = Array.from(document.querySelectorAll(".hero-text > *"));
  hide(heroItems);
  fadeUp(heroItems, { delay: stagger(0.12, { startDelay: 0.1 }) });

  // ---------- 8. ภาพเปิดหน้า: scale-in เบาๆ พร้อม hero ----------
  if (heroArt) {
    heroArt.style.opacity = "0";
    animate(
      heroArt,
      { opacity: [0, 1], scale: [0.96, 1] },
      { duration: 0.7, ease: EASE, delay: 0.25 }
    );
  }

  // ---------- 6 + 7. ทุก section: fade+slide ครั้งแรกที่เข้ามา ----------
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const sec = entry.target;
        io.unobserve(sec); // เล่นครั้งเดียวพอ

        // หัวข้อ + การ์ดใน section นี้ ค่อยๆ ขึ้นทีละชิ้น
        const items = sec.querySelectorAll(".section-tag, .section-title, .section-sub, .card");
        hide(Array.from(items));
        fadeUp(Array.from(items), { delay: stagger(0.1) });

        // Skills: ป้าย tag ในแต่ละการ์ด stagger ตามหลังอีกชั้น (ขยับน้อยๆ แค่ 8px)
        if (sec.id === "skills") {
          const tags = sec.querySelectorAll(".tags span");
          hide(Array.from(tags));
          animate(
            Array.from(tags),
            { opacity: [0, 1], y: [8, 0] },
            { duration: 0.4, ease: EASE, delay: stagger(0.06, { startDelay: 0.3 }) }
          );
        }
      });
    },
    { threshold: 0.15 }
  );

  // ช่องทางติดต่อควรมองเห็นทันทีเมื่อเข้าจากเมนูหรือ URL #contact
  document.querySelectorAll("section:not(.hero, #contact)").forEach((sec) => io.observe(sec));
}
