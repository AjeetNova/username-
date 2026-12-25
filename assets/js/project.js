import { githubAccount, loadProjects } from "./projects.js";

const root = document.querySelector("#project-detail");
const githubProfile = `https://github.com/${githubAccount}`;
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

function textElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function section(title, content) {
  const block = document.createElement("section");
  block.className = "detail-section";
  block.append(textElement("h2", "section-heading", title), content);
  return block;
}

function renderProject(project) {
  const page = document.createElement("article");
  page.className = "detail-layout";
  const main = document.createElement("div");
  main.className = "detail-main";
  const artwork = document.createElement("div");
  artwork.className = "detail-art";
  const imageUrl = safeUrl(project.thumbnail);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = `${project.name} project preview`;
    image.addEventListener("error", () => image.remove(), { once: true });
    artwork.append(image);
  } else {
    artwork.append(textElement("span", "artwork-initial", project.name.trim().charAt(0).toUpperCase()));
  }
  const logoUrl = safeUrl(project.logo);
  if (logoUrl) {
    const logo = document.createElement("img");
    logo.className = "project-logo";
    logo.src = logoUrl;
    logo.alt = `${project.name} logo`;
    logo.addEventListener("error", () => logo.remove(), { once: true });
    artwork.append(logo);
  }
  const header = document.createElement("header");
  header.className = "detail-header";
  header.append(textElement("span", "eyebrow", project.category));
  header.append(textElement("h1", "detail-title", project.name));
  const meta = document.createElement("div");
  meta.className = "detail-meta";
  if (project.status) meta.append(textElement("span", "status-pill", project.status));
  if (project.addedAt) meta.append(textElement("span", "", `Added ${project.addedAt}`));
  header.append(meta);
  header.append(textElement("p", "detail-description", project.description || project.shortDescription));
  const actions = document.createElement("div");
  actions.className = "detail-actions";
  const liveUrl = safeUrl(project.liveDemoUrl);
  const codeUrl = safeUrl(project.githubUrl);
  if (liveUrl) {
    const live = textElement("a", "button button-primary", "Live Demo");
    live.href = liveUrl;
    live.target = "_blank";
    live.rel = "noopener noreferrer";
    actions.append(live);
  }
  if (codeUrl) {
    const code = textElement("a", "button button-quiet", "GitHub Code");
    code.href = codeUrl;
    code.target = "_blank";
    code.rel = "noopener noreferrer";
    actions.append(code);
    const releases = textElement("a", "button button-quiet", "GitHub Releases");
    releases.href = `${codeUrl.replace(/\/+$/, "")}/releases`;
    releases.target = "_blank";
    releases.rel = "noopener noreferrer";
    actions.append(releases);
  }
  const apkUrl = safeUrl(project.apk?.url);
  if (apkUrl) {
    const install = textElement("a", "button button-primary", "Install APK");
    install.href = apkUrl;
    install.target = "_blank";
    install.rel = "noopener noreferrer";
    install.setAttribute("download", "");
    actions.append(install);
    const apkMeta = [project.apk.version && `Version ${project.apk.version}`, project.apk.size]
      .filter(Boolean).join(" · ");
    if (apkMeta) actions.append(textElement("span", "download-meta", apkMeta));
  }
  const pwaUrl = safeUrl(project.pwaInstallUrl);
  if (pwaUrl) {
    const install = textElement("a", "button button-quiet", "Install App");
    install.href = pwaUrl;
    install.target = "_blank";
    install.rel = "noopener noreferrer";
    actions.append(install);
  }
  if (actions.childElementCount) header.append(actions);
  main.append(artwork, header);

  if (Array.isArray(project.features) && project.features.length) {
    const list = document.createElement("ul");
    list.className = "detail-list";
    project.features.forEach((feature) => list.append(textElement("li", "", feature)));
    main.append(section("Features", list));
  }
  if (Array.isArray(project.technologies) && project.technologies.length) {
    const tags = document.createElement("div");
    tags.className = "tech-tags";
    project.technologies.forEach((tech) => tags.append(textElement("span", "tech-tag", tech)));
    main.append(section("Built with", tags));
  }
  if (Array.isArray(project.screenshots) && project.screenshots.length) {
    const gallery = document.createElement("div");
    gallery.className = "screenshot-gallery";
    project.screenshots.forEach((source, index) => {
      const url = safeUrl(source);
      if (!url) return;
      const image = document.createElement("img");
      image.src = url;
      image.alt = `${project.name} screenshot ${index + 1}`;
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove(), { once: true });
      gallery.append(image);
    });
    if (gallery.childElementCount) main.append(section("Screenshots", gallery));
  }
  page.append(main);
  root.replaceChildren(page);
  document.title = `${project.name} — AJEET NOVA`;
}

const slug = new URLSearchParams(window.location.search).get("slug");
async function loadProject() {
  root.replaceChildren(textElement("p", "registry-status", "Loading project details from GitHub…"));
  try {
    const projects = await loadProjects();
    const project = projects.find((entry) => entry.slug === slug);
    if (project) {
      renderProject(project);
      return;
    }
    showNotFound();
  } catch (error) {
    console.error("Could not load this project from GitHub.", error);
    root.replaceChildren();
    const status = document.querySelector("#registry-status");
    status.textContent = "Could not load project details from GitHub. Check your connection and reload the page.";
    status.classList.add("registry-error");
    status.hidden = false;
  }
}

function showNotFound() {
  root.replaceChildren();
  const notFound = document.querySelector("#project-not-found");
  notFound.hidden = false;
  document.title = "Project not found — AJEET NOVA";
}
loadProject();
