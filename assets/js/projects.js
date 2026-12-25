export const githubAccount = "AjeetNova";
const hiddenRepositoryIds = new Set([1511360655]);

// Public, non-fork repositories are discovered from GitHub. Add optional project
// details here when you want to provide real screenshots, features, APKs, or demos.
export const projectDetails = [
  {
    slug: "username-",
    name: "AjeetNova",
    shortDescription: "A polished home for every project, experiment, and idea.",
    description: "A responsive personal project hub that brings Ajeet's work together in one place, with searchable project cards and dedicated project previews.",
    category: "Portfolio",
    technologies: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
    features: ["Automatic public repository discovery", "Search and category filters", "Individual project preview pages"],
    status: "Live portfolio",
    featured: true,
    thumbnail: "assets/project-covers/ajeet-devx.svg",
    logo: "favicon.svg",
    liveDemoUrl: "https://ajeetnova.github.io/username-/",
  },
];
export const projects = [];

export async function loadProjects() {
  const discovered = [];
  for (let page = 1; ; page += 1) {
    const response = await fetch(
      `https://api.github.com/users/${githubAccount}/repos?per_page=100&sort=updated&page=${page}`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) {
      throw new Error(`GitHub returned ${response.status} while loading repositories.`);
    }
    const repositories = await response.json();
    if (!Array.isArray(repositories)) {
      throw new Error("GitHub returned an unexpected repository list.");
    }
    discovered.push(...repositories.filter((repository) => (
      !repository.fork
      && repository.size > 0
      && repository.name.toLowerCase() !== githubAccount.toLowerCase()
      && !hiddenRepositoryIds.has(repository.id)
    )));
    if (repositories.length < 100) break;
  }

  const detailsBySlug = new Map(projectDetails
    .filter((project) => !project.repoId)
    .map((project) => [project.slug, project]));
  const detailsByRepoId = new Map(projectDetails
    .filter((project) => project.repoId)
    .map((project) => [project.repoId, project]));
  const repositoriesBySlug = new Map();
  for (const repository of discovered) {
    const details = detailsByRepoId.get(repository.id) || detailsBySlug.get(repository.name);
    const overrides = details || {};
    const project = {
      slug: overrides.slug || repository.name,
      name: repository.name,
      shortDescription: repository.description || "No description has been added to this repository yet.",
      description: repository.description || "No description has been added to this repository yet.",
      category: repository.language || "Repository",
      technologies: repository.language ? [repository.language, ...(repository.topics || [])] : (repository.topics || []),
      features: [],
      status: repository.archived ? "Archived" : "Public repository",
      featured: false,
      addedAt: repository.created_at,
      thumbnail: "",
      logo: "",
      screenshots: [],
      liveDemoUrl: repository.homepage || "",
      githubUrl: repository.html_url,
      apk: null,
      pwaInstallUrl: "",
      ...overrides,
    };
    repositoriesBySlug.set(project.slug, project);
  }

  for (const [slug, details] of detailsBySlug) {
    if (!repositoriesBySlug.has(slug)) repositoriesBySlug.set(slug, details);
  }
  projects.splice(0, projects.length, ...repositoriesBySlug.values());
  return projects;
}
