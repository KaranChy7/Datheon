const root = document.documentElement,
  themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("karan-theme");
if (savedTheme) root.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  localStorage.setItem("karan-theme", next);
  themeToggle.textContent = next === "light" ? "☾" : "☼";
});
themeToggle.textContent = root.dataset.theme === "light" ? "☾" : "☼";
const menuToggle = document.getElementById("menuToggle"),
  navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "✕" : "☰";
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }),
);
const modal = document.getElementById("projectModal");
function closeModal() {
  modal.classList.remove("open");
}
document.querySelectorAll("[data-project]").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.getElementById("modalTitle").textContent = btn.dataset.project;
    document.getElementById("modalDescription").textContent =
      btn.dataset.description;
    modal.classList.add("open");
  }),
);
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
document.getElementById("year").textContent = new Date().getFullYear();
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }),
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
