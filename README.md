# Layomi Olagunju: portfolio website

A static portfolio site (HTML, CSS and JavaScript, no frameworks) for Oluwalayomi "Layomi" Olagunju, Outbound Sales & Customer Support Specialist.

## Folder structure

```
layomi-portfolio/
├── index.html              The whole page, plus the four case studies (in <template> tags)
├── .nojekyll               Tells GitHub Pages to serve the files as they are
├── css/style.css           All styles: palette, typography, layout, animation, responsive rules
├── js/main.js              Navigation, scroll reveals, counters, carousel, case-study popup, image preview
└── assets/
    ├── img/                Portrait (background recoloured to the site's champagne)
    ├── work/               Work screenshots (prospect and customer names blurred)
    ├── playbooks/          The four playbook PDFs plus three preview pages for each
    └── icons/              Tool logos (Simple Icons, CC0). Already inlined in index.html, kept here for reference
```

## Publish on GitHub Pages

1. Sign in to GitHub and create a new **public** repository, for example `layomi-portfolio`.
   To have the site live at `https://<username>.github.io/` with no sub-path, name the repository `<username>.github.io`.
2. On the repository page, click **Add file → Upload files**.
3. Open the `layomi-portfolio` folder on your computer, select **everything inside it** (`index.html`, `.nojekyll`, `css`, `js` and `assets`), and drag it all onto the upload area.
   Upload the folder's contents, not the folder itself, so that `index.html` sits at the top level of the repository.
   `.nojekyll` is a hidden file. If you can't see it, turn on hidden files (Windows: File Explorer → View → Show → Hidden items).
4. Click **Commit changes**.
5. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose the **main** branch and the **/ (root)** folder, then click **Save**.
6. Wait a minute or two, then refresh the page. GitHub shows the live address at the top, for example `https://<username>.github.io/layomi-portfolio/`.

### Updating the site later

Edit or upload the changed file on GitHub and commit. The live site updates within a minute or two.

### Using Git instead of the browser

```bash
cd layomi-portfolio
git init
git add .
git commit -m "Layomi Olagunju portfolio"
git branch -M main
git remote add origin https://github.com/<username>/layomi-portfolio.git
git push -u origin main
```

Then follow step 5 above.

## Preview on your own computer

Double-click `index.html` to open it in a browser. Fonts load from Google Fonts, so you need an internet connection to see the correct typography.

## Where to edit content

| What | Where |
|---|---|
| Headline, about text, method, services | `index.html` (sections are labelled with comments) |
| Case studies | the `<template id="case-…">` blocks near the end of `index.html` |
| Image preview captions | the `galleries` object in `js/main.js` |
| Colours and fonts | the `:root` variables at the top of `css/style.css` |
| Contact details | the `#contact` section of `index.html` |
