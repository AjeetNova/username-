import { githubAccount, loadProjects, projects } from "./projects.js";

const githubProfile = `https://github.com/${githubAccount}`;
const projectGrid = document.querySelector("#project-grid");
const emptyState = document.querySelector("#empty-state");
const registryStatus = document.querySelector("#registry-status");
const searchInput = document.querySelector("#project-search");
const filterList = document.querySelector("#category-filters");
const count = document.querySelector("#project-count");
const featuredSection = document.querySelector("#featured-section");
const featuredGrid = document.querySelector("#featured-grid");
const recentSection = document.querySelector("#recent-section");
const recentGrid = document.querySelector("#recent-grid");

document.querySelectorAll("[data-github-profile]").forEach((link) => {
  link.href = githubProfile;
});
document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const safeUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
};

function makeArtwork(project, className = "project-art") {
  const artwork = document.createElement("div");
  artwork.className = className;
  const thumbnailUrl = safeUrl(project.thumbnail);
  if (thumbnailUrl) {
    const image = document.createElement("img");
    image.src = thumbnailUrl;
    image.alt = `${project.name} preview`;
    image.loading = "lazy";
    image.addEventListener("error", () => image.remove(), { once: true });
    artwork.append(image);
  } else {
    const initial = document.createElement("span");
    initial.className = "artwork-initial";
    initial.textContent = project.name.trim().charAt(0).toUpperCase();
    initial.setAttribute("aria-hidden", "true");
    artwork.append(initial);
    const mark = document.createElement("span");
    mark.className = "artwork-orbit";
    mark.setAttribute("aria-hidden", "true");
    artwork.append(mark);
  }
  const logoUrl = safeUrl(project.logo);
  if (logoUrl) {
    const logo = document.createElement("img");
    logo.className = "project-logo";
    logo.src = logoUrl;
    logo.alt = `${project.name} logo`;
    logo.loading = "lazy";
    logo.addEventListener("error", () => logo.remove(), { once: true });
    artwork.append(logo);
  }
  return artwork;
}

function projectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.append(makeArtwork(project));
  const body = document.createElement("div");
  body.className = "project-card-body";
  const meta = document.createElement("div");
  meta.className = "project-meta";
  const category = document.createElement("span");
  category.className = "eyebrow";
  category.textContent = project.category;
  meta.append(category);
  if (project.status) {
    const status = document.createElement("span");
    status.className = "status-pill";
    status.textContent = project.status;
    meta.append(status);
  }
  const title = document.createElement("h3");
  title.textContent = project.name;
  const description = document.createElement("p");
  description.textContent = project.shortDescription;
  const actions = document.createElement("div");
  actions.className = "card-actions";
  const demo = document.createElement("a");
  demo.className = "button button-primary button-small";
  demo.href = `project.html?slug=${encodeURIComponent(project.slug)}`;
  demo.textContent = "Demo";
  const code = document.createElement("a");
  code.className = "button button-quiet button-small";
  code.href = safeUrl(project.githubUrl);
  code.target = "_blank";
  code.rel = "noopener noreferrer";
  code.textContent = "Code";
  actions.append(demo, code);
  body.append(meta, title, description, actions);
  card.append(body);
  return card;
}

function renderFilters() {
  const categories = [...new Set(projects.map((project) => project.category).filter(Boolean))].sort();
  filterList.replaceChildren();
  ["All", ...categories].forEach((category, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-chip${index === 0 ? " is-active" : ""}`;
    button.dataset.category = category;
    button.setAttribute("aria-pressed", String(index === 0));
    button.textContent = category;
    filterList.append(button);
  });
}

function matchingProjects() {
  const query = searchInput.value.trim().toLowerCase();
  const activeCategory = filterList.querySelector(".is-active")?.dataset.category || "All";
  return projects.filter((project) => {
    const searchable = [
      project.name, project.shortDescription, project.description, project.category,
      ...(project.technologies || []), ...(project.features || []),
    ].join(" ").toLowerCase();
    return (activeCategory === "All" || project.category === activeCategory)
      && (!query || searchable.includes(query));
  });
}

function renderProjects() {
  const filtered = matchingProjects();
  projectGrid.replaceChildren(...filtered.map(projectCard));
  count.textContent = String(projects.length).padStart(2, "0");
  emptyState.hidden = filtered.length !== 0;
  const emptyTitle = emptyState.querySelector("h3");
  const emptyCopy = emptyState.querySelector("p");
  if (!projects.length) {
    emptyTitle.textContent = "No public repositories found";
    emptyCopy.textContent = "Public, non-fork repositories from the GitHub profile will appear here.";
  } else if (filtered.length === 0) {
    emptyTitle.textContent = "No matching projects";
    emptyCopy.textContent = "Try another search or category.";
  } else {
    emptyTitle.textContent = "Your next idea goes here";
    emptyCopy.textContent = "Projects added to the central registry will appear here automatically.";
  }
}

function renderHighlights() {
  const featured = projects.filter((project) => project.featured).slice(0, 3);
  featuredSection.hidden = featured.length === 0;
  featuredGrid.replaceChildren(...featured.map(projectCard));
  const recent = projects.filter((project) => Number.isFinite(Date.parse(project.addedAt || "")))
    .sort((a, b) => (Date.parse(b.addedAt || "") || 0) - (Date.parse(a.addedAt || "") || 0))
    .slice(0, 3);
  recentSection.hidden = recent.length === 0;
  recentGrid.replaceChildren(...recent.map(projectCard));
}

filterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  filterList.querySelectorAll(".filter-chip").forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-pressed", String(active));
  });
  renderProjects();
});
searchInput.addEventListener("input", renderProjects);

async function refreshProjects() {
  registryStatus.hidden = false;
  registryStatus.textContent = "Loading public repositories from GitHub…";
  registryStatus.classList.remove("registry-error");
  try {
    await loadProjects();
    registryStatus.hidden = true;
    renderFilters();
    renderHighlights();
    renderProjects();
  } catch (error) {
    console.error("Could not load repositories from GitHub.", error);
    registryStatus.classList.add("registry-error");
    registryStatus.replaceChildren();
    const message = document.createElement("span");
    message.textContent = "Could not load projects from GitHub. Check your connection and try again.";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "registry-retry";
    retry.textContent = "Retry";
    retry.addEventListener("click", refreshProjects, { once: true });
    registryStatus.append(message, retry);
    renderFilters();
    renderHighlights();
    renderProjects();
  }
}

const phrases = [
  "Hi, I'm Ajeet Vishwakarma",
  "Class 9 Student",
  "Aspiring Software Developer",
  "Future AI Developer",
  "Building Amazing Projects",
  "Exploring Artificial Intelligence",
];
const typedText = document.querySelector("#typed-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;
function typeNext() {
  const phrase = phrases[phraseIndex];
  typedText.textContent = phrase.slice(0, charIndex);
  if (!deleting && charIndex < phrase.length) {
    charIndex += 1;
    window.setTimeout(typeNext, 62);
  } else if (!deleting) {
    deleting = true;
    window.setTimeout(typeNext, 1500);
  } else if (charIndex > 0) {
    charIndex -= 1;
    window.setTimeout(typeNext, 28);
  } else {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    window.setTimeout(typeNext, 350);
  }
}
if (reduceMotion) {
  typedText.textContent = phrases[0];
} else {
  typeNext();
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  navLinks.classList.toggle("is-open", !expanded);
});
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

renderFilters();
renderHighlights();
renderProjects();
refreshProjects();
