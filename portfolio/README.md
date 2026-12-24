# Karan Chaudhary — Developer Portfolio

A mobile-first, responsive single-page portfolio built with semantic HTML5, CSS Grid/Flexbox, and vanilla JavaScript. HTML, CSS, and JavaScript are kept in separate files. No build step or dependencies are required.

## Project structure

```text
karan-portfolio/
├── index.html        # Page structure and content
├── css/
│   └── style.css     # Layout, responsive styles, themes, animations
├── js/
│   └── script.js     # Theme toggle, mobile menu, project modals, reveal effects
└── README.md
```

## Run locally

Open `index.html` in a browser, or serve this folder with a local static server. Keep the `css` and `js` folders beside `index.html` so the linked files load correctly.

## Before publishing

1. Replace draft project cards with accurate descriptions, technology tags, screenshots, and live/repository URLs.
2. Add your GitHub and LinkedIn profile URLs.
3. Add a downloadable PDF resume link if desired.
4. Review the contact details and all project information.

## Deploy

### GitHub Pages
1. Push the complete folder structure to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

### Netlify
Import the GitHub repository or drag the complete `karan-portfolio` folder into Netlify. No build command is required; use the project root as the publish directory.

### Vercel
Import the repository, choose the **Other** framework preset if prompted, leave the build command empty, and use `.` as the output directory.
