const header = document.querySelector(".header");
const toggle = header.querySelector(".toggle");
const sections = [...header.querySelectorAll('nav a[href^="#"]')].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));

document.querySelector(".year").textContent = new Date().getFullYear();

function setNav(open) {
  header.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.addEventListener("click", () => {
  const opening = !header.classList.contains("open");
  setNav(opening);
  if (opening) header.querySelector("nav a").focus({ preventScroll: true });
});
document.addEventListener("click", event => {
  if (!header.contains(event.target) || event.target.closest("a")) setNav(false);
});
document.addEventListener("focusin", event => {
  if (!header.contains(event.target)) setNav(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    setNav(false);
    toggle.focus();
  }
});

function updateHeader() {
  header.classList.toggle("solid", window.scrollY > 30);
  if (!sections.length) return;
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = bottom ? sections.at(-1) : sections.findLast(({ section }) =>
    section.getBoundingClientRect().top <= header.offsetHeight + 40
  );
  for (const item of sections) {
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader);
updateHeader();

function connectDialog(trigger, dialog) {
  if (!dialog?.showModal) return;
  document.querySelectorAll(trigger).forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      event.preventDefault();
      dialog.showModal();
    });
  });
  dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

connectDialog(".call", document.querySelector("#call"));
connectDialog(".exterior", document.querySelector("#photo"));

const hero = document.querySelector(".hero");
if (hero) {
  const slides = hero.querySelectorAll(".slides img");
  const progress = hero.querySelector(".progress");
  const caption = hero.querySelector(".caption");
  const [previous, next] = hero.querySelectorAll(".controls button");
  let current = 0;

  function move(step) {
    slides[current].classList.remove("current");
    current = (current + step + slides.length) % slides.length;
    const dish = slides[current];
    dish.classList.add("current");
    progress.firstElementChild.textContent = String(current + 1).padStart(2, "0");
    progress.style.setProperty("--step", (current + 1) / slides.length * 100 + "%");
    caption.lastElementChild.textContent = dish.alt;
    caption.href = "menu.html?" + new URLSearchParams({ q: dish.alt });
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  hero.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  });
  let start;
  hero.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
  });
}
