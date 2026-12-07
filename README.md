# Influencer Media Kit

A clean, responsive, single-page media kit built with plain HTML, CSS and JavaScript.
No build tools, no backend, so it works on GitHub Pages.

## Quick start

1. Open `data/config.js` and replace the sample data with your own.
2. Put your profile photo at `assets/profile.jpg` (or use a full image URL in the config).
3. Add collaboration images to `assets/collabs/` (optional).
4. Preview locally (see below), then deploy.

## What you can edit in `data/config.js`

| Section | What it controls |
|---|---|
| `theme.primaryColor` | Brand colour (any hex, e.g. `#e11d48`). Text colour adapts automatically. |
| `meta` | Page title, description, "updated" date, footer text |
| `profile` | Name, tagline, photo path/URL, photo alt text |
| `about` | Bio text, `maxChars` limit (default 400; longer text is shortened) |
| `socials` | Platform (`instagram`, `x`, `youtube`, `tiktok`, `pinterest`), handle, URL |
| `stats` | Per-platform numbers. Use raw numbers (`125000` shows as `125K`). Delete any field to hide it. |
| `audience` | Age, gender and location percentages. Set `enabled: false` to hide |
| `collaborations` | Brand, description, image, optional link. Set `enabled: false` to hide |
| `rates` | Rate card with currency and note. Set `enabled: false` to hide |
| `contact` | Email (mailto), phone (tel, optional), location, response time |

Tips:
- Use a square profile photo of at least 400×400 px. It is cropped to a circle automatically.
- Keep images under ~300 KB (JPG/WebP) so the page loads quickly.
- Image file names are case-sensitive on GitHub Pages: `Profile.JPG` is not `profile.jpg`.
- The "Save as PDF" button uses your browser's print dialog, with a print-friendly layout.

## Preview locally

Simplest: double-click `index.html`.

Or run a small local server from the project folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

### 1. Create a repository
1. Sign in at https://github.com and click **New repository**.
2. Name it:
   - `YOUR-USERNAME.github.io` for a main site at `https://YOUR-USERNAME.github.io/`, **or**
   - any name (e.g. `media-kit`) for a project site at `https://YOUR-USERNAME.github.io/media-kit/`.
3. Set it to **Public** (required for Pages on free accounts) and click **Create repository**.

### 2. Upload your files
**Option A: web upload**
1. In the new repo, click **Add file → Upload files**.
2. Drag in everything inside the `media-kit` folder (`index.html`, `css/`, `js/`, `data/`, `assets/`, `README.md`).
   `index.html` must be at the **root** of the repository.
3. Click **Commit changes**.

**Option B: command line**
```bash
cd media-kit
git init
git add .
git commit -m "Add media kit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

### 3. Turn on GitHub Pages
1. In the repo, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait 1–2 minutes. Refresh the page and your live URL appears at the top.

### 4. Updating later
Edit `data/config.js` on GitHub (pencil icon) or push a new commit. The site refreshes in about a minute.
If you don't see changes, do a hard refresh (Ctrl/Cmd + Shift + R).

### Optional: custom domain
In **Settings → Pages → Custom domain**, enter your domain and add the DNS records GitHub lists.
Tick **Enforce HTTPS** once available.

## Troubleshooting

- **404 on the site:** check that `index.html` is in the repository root and Pages is set to `main` / root.
- **Styles or script missing:** folder and file names are case-sensitive; check `css/styles.css` and `js/main.js` match exactly.
- **Photo not showing:** check the path in `config.js`. Initials are shown as a fallback when it fails.
- **Blank page:** open the browser console (F12). A typo such as a missing comma in `config.js` is the usual cause.

## Accessibility

Semantic HTML landmarks, skip link, alt text, visible focus outlines, keyboard-friendly navigation, text colour chosen for contrast against your primary colour, and `prefers-reduced-motion` support.