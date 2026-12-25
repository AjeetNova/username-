# AJEET NOVA

AJEET NOVA is a responsive, dependency-free project portfolio that can be hosted on GitHub Pages. The homepage automatically discovers public, non-fork project repositories with files from the **AjeetNova** GitHub account. The profile README repository, empty repositories, and an older duplicate portfolio repository are skipped in favor of the original `username-` project. Each project appears once in a single searchable grid; featured projects are highlighted and sorted to the top. New public project repositories appear automatically; no card or page edits are needed. Private repositories and forks are not included.

## Customize a project

To customize a repository's display name, description, thumbnail, features, APK, or PWA URL, add an override object inside the `projectDetails` array in `assets/js/projects.js`. Set `slug` to the repository name, or use its stable GitHub `repoId` to give it a clean project URL alias; `name` is the polished title visitors see:

```js
export const projectDetails = [{
  slug: "your-project", // unique URL-safe ID
  name: "Your project name",
  shortDescription: "A concise description for the project card.",
  description: "A fuller description shown on the project page.",
  category: "Web",
  technologies: ["HTML", "CSS", "JavaScript"],
  features: ["A real project feature"],
  status: "Completed", // e.g. Completed, In progress
  featured: false,
  addedAt: "2026-12-25", // YYYY-MM-DD
  thumbnail: "", // optional image URL or repository-relative path
  logo: "", // optional image URL or repository-relative path
  screenshots: [], // optional real screenshot URLs/paths
  liveDemoUrl: "", // optional; use the actual deployed demo URL
  apk: null, // optional; see below
  pwaInstallUrl: "" // optional URL to the actual installable web app
}];
```

GitHub fills in the repository name, description, language, topics, creation date, and repository URL automatically. An override only needs the `slug` plus the real fields you want to customize.

For a real APK, replace `null` with an object containing its direct GitHub Release asset URL, version, and (if known) file size:

```js
apk: {
  url: "https://github.com/AjeetNova/your-project/releases/download/v1.0.0/app.apk",
  version: "1.0.0",
  size: "12 MB"
}
```

The APK button is hidden unless a real APK URL is provided. A PWA button is shown only when `pwaInstallUrl` points to the real installable app. It opens that app; the browser controls the installation prompt.

## Run locally

Open `index.html` in a browser, or start a local static server from the repository root:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish with GitHub Pages

GitHub Pages is configured for this repository and the site deploys from `main` with `.github/workflows/pages.yml`. The site uses relative asset paths and works at <https://ajeetnova.github.io/username-/>. The included `404.html` provides a branded not-found page.

## Search engine discovery

The homepage includes a canonical URL, search-friendly title and description, social preview metadata, and Person structured data. `robots.txt` allows crawling and points search engines to `sitemap.xml`. After deployment, add `https://ajeetnova.github.io/username-/` as a property in Google Search Console and submit `https://ajeetnova.github.io/username-/sitemap.xml`. Search engines decide when and whether to index a site; metadata cannot guarantee a ranking or an immediate result.

## Project fields

| Field | Purpose |
| --- | --- |
| `slug` | Unique identifier used by the project detail URL |
| `name`, `shortDescription`, `description` | Project title and card/detail copy |
| `category`, `technologies`, `features`, `status` | Searchable metadata and detail-page content |
| `featured`, `addedAt` | Featured and recently-added sections |
| `thumbnail`, `logo`, `screenshots` | Optional real project media |
| `liveDemoUrl`, `githubUrl` | Actual project destinations |
| `apk` | Optional release asset, version, and file size |
| `pwaInstallUrl` | Optional link to the actual installable PWA |

The website loads the public account repository list from the GitHub API, so visitors need an internet connection. Use only project links and media that exist; leave optional values out until they are real.
