// Soft cursor glow that follows the pointer with a little easing.
const glow = document.querySelector(".cursor-glow");
let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
let glowX = mouseX, glowY = mouseY;
window.addEventListener("mousemove", (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
});
function animateGlow() {
  glowX += (mouseX - glowX) * 0.12;
  glowY += (mouseY - glowY) * 0.12;
  if (glow) glow.style.transform = `translate(${glowX - 180}px, ${glowY - 180}px)`;
  requestAnimationFrame(animateGlow);
}
if (window.matchMedia("(pointer: fine)").matches) animateGlow();
else if (glow) glow.style.display = "none";

// Reveal content as it enters the viewport.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 80}ms`;
  observer.observe(element);
});

// Mobile navigation.
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });
});

// Highlight the navigation item for the section currently in view.
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");
const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach(section => activeObserver.observe(section));

// Drag interaction: drag the hero portrait horizontally/vertically on desktop.
// On touch screens, native vertical page scrolling remains available.
const dragSurface = document.querySelector(".hero-visual");
const portraitFrame = document.querySelector(".portrait-frame");
if (dragSurface && portraitFrame && window.matchMedia("(pointer: fine)").matches) {
  let dragging = false;
  let startX = 0, startY = 0, rotateX = 0, rotateY = 0;
  dragSurface.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    dragSurface.classList.add("dragging");
    dragSurface.setPointerCapture(event.pointerId);
  });
  dragSurface.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    rotateY = Math.max(-18, Math.min(18, dx * 0.16));
    rotateX = Math.max(-12, Math.min(12, -dy * 0.12));
    portraitFrame.style.transform = `perspective(900px) rotate(-2deg) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
  });
  const stopDrag = () => {
    if (!dragging) return;
    dragging = false;
    dragSurface.classList.remove("dragging");
    portraitFrame.style.transform = "rotate(-2deg)";
  };
  dragSurface.addEventListener("pointerup", stopDrag);
  dragSurface.addEventListener("pointercancel", stopDrag);
  dragSurface.addEventListener("lostpointercapture", stopDrag);
}
