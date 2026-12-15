# Sifatullah Bilal — Research Portfolio

A responsive, multi-page academic portfolio for an undergraduate microbiology student at North South University.

## Open in VS Code

1. Open the project folder in VS Code.
2. Confirm that `index.html` is in the project root.
3. Recommended: install the Live Server extension.

## Preview locally

### VS Code Live Server

Open `index.html`, then choose **Go Live** from the VS Code status bar.

### Python static server

```bash
cd /path/to/this/project
python3 -m http.server 8000
```

Visit `http://localhost:8000`.

## Edit personal information

Personal details are written directly in the HTML files. Search for `Sifatullah Bilal`, `North South University`, or `sifatullah.bilal.251@northsouth.edu` and update matching text. Keep the same relative link paths.

## Replace social and profile links

The following verified URLs should replace placeholders: LinkedIn, GitHub, Google Scholar, ORCID, Zenodo, and institutional repositories. Update the relevant cards in `contact.html` and `publications.html`. Do not add URLs until they have been verified.

## Add research results

Use the project pages under `projects/`. Replace clearly marked `[Add verified ...]` placeholders only with verified project records. Keep computational predictions separate from experimental findings.

## Add publications

Update `publications.html`. Use accurate status labels: Published, Preprint, Poster, Ongoing, or In preparation. Add DOI, repository, or presentation links only when verified.

## Upload scientific figures

Place images in `assets/images/` and reference them relative to the current HTML file, for example `assets/images/figure.png` from root pages or `../assets/images/figure.png` from project pages. Optimize images and provide alt text.

## Upload to GitHub

```bash
git init
git add .
git commit -m "Create academic research portfolio"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

Replace `USERNAME` and `REPOSITORY` with the real GitHub repository values.

## Enable GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose `main` and `/ (root)`.
5. Save and wait for the published URL.

## Custom domain

In repository Pages settings, enter the domain under **Custom domain**. Create the DNS records requested by GitHub, then enable HTTPS after DNS verification.

## Project structure

- `index.html` — landing page
- `about.html` — academic biography
- `research.html` — research interests and projects
- `projects/` — reserved for future verified project pages
- `publications.html` — research outputs
- `skills.html` — methods and laboratory skills
- `contact.html` — contact information
- `assets/css/style.css` — shared design system
- `assets/js/main.js` — navigation and lightweight motion

The site uses only HTML, CSS, and vanilla JavaScript and does not require a backend.
