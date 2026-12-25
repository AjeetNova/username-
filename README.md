# AJEET DEVX

AJEET DEVX is a responsive, dependency-free project portfolio that can be hosted on GitHub Pages. The homepage and project detail pages are generated from one project registry; there are no sample projects or invented demo/download links.

## Add a project

Edit `assets/js/projects.js` and add one object to the exported `projects` array:

```js
{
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
  githubUrl: "", // actual repository URL
  apk: null, // optional; see below
  pwaInstallUrl: "" // optional URL to the actual installable web app
}
```

Only `slug`, `name`, `shortDescription`, `description`, `category`, and the actual `githubUrl` are needed to get started. Add actual features, technologies, screenshots, and links as they become available. Cards and detail pages are generated automatically from this file.

For a real APK, replace `null` with an object containing its direct GitHub Release asset URL, version, and (if known) file size:

```js
apk: {
  url: "", // actual GitHub Release APK asset URL
  version: "1.0.0",
  size: "12 MB"
}
```

The APK button is hidden unless a valid APK URL is provided. A PWA button is shown only when `pwaInstallUrl` points to the real installable app. It opens that app; the browser controls the installation prompt.

## Run locally

Open `index.html` in a browser, or start a local static server from the repository root:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. The site uses relative asset paths and works at a GitHub Pages project URL. The included `404.html` provides a branded not-found page.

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

Use only project links and media that exist. Leave optional values empty until they are real.
