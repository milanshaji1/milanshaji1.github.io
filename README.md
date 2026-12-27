# milanshaji1.github.io

My portfolio, live at [milanshaji.com](https://milanshaji.com). It's built with React, Vite and plain CSS, and prerendered to a single HTML page, so all of it can be read without JavaScript.

The look borrows from two sites I like: the restraint of p5aholic.me (hairline frame, thin type, side switches, grain) and the movement of dennissnellenberg.com (the opening curtain, the big name, the round badge, rolling links, magnetic buttons).

The site opens by counting in four results from the projects, then the curtain lifts. If a visitor's device asks for less motion, they go straight to the page and nothing on it moves.

## Where the figures come from

Every project result on the site is stored in that project's repo. `npm run check:figures` reads those files from GitHub and compares them with the site, its opening, the share card and the resume. It fails if any of them says something different, or if the site shows a percentage or an "N of M" that no file backs up.

The check runs on pull requests and every Monday, since the project repos can change without this one. Deploys skip it, so a change in another repo can't block an edit to the resume.

Facts about me, such as sales results and the Kaggle placing, have no file to check against.

## Develop

You need Node 22.12 or later, and Chrome or Chromium for the PDF, the share card and the browser checks. Set `CHROME_PATH` if yours isn't found.

```sh
npm install
npm run build     # once, to make the resume PDF and the share card
npm run dev       # http://localhost:4177
```

| To change | Edit |
| --- | --- |
| any text on the site | `src/content.js` |
| the resume | `resume/resume.html` |
| the card shown when the site is shared | `scripts/og-card.html` |
| the title and description in search results | `index.html` |

| Command | What it does |
| --- | --- |
| `npm run build` | makes the PDF, the share card and the site in `dist/` |
| `npm run build:site` | makes the site only, then checks its HTML |
| `npm run preview` | serves `dist/` |
| `npm run check:browser` | opens `dist/` in Chrome at laptop and phone sizes |
| `npm run check:figures` | compares the figures with the project repos |

The browser checks cover the opening, the first screen, links to a single project, text contrast in both themes, printing, the resume viewer and visitors who have asked for less motion. Tabbing through the PDF inside the resume viewer still needs a person: open it, press Tab and Shift+Tab through the buttons and the PDF, then Escape. Focus should return to the link that opened it.

## The resume

`resume/resume.html` is the only source for the PDF, which has to come out at two A4 pages. Run `npm run resume` to see the result in `public/Milan-Shaji-Resume.pdf`, then push to `main` to publish it. If an edit runs past two pages the build stops, and the live site keeps the last good version. Tighten the `@page` margin, the line height or the `.entry` spacing before cutting any content.

The PDF and `public/og.png` are built on every deploy and aren't stored in git.

## Pictures and clips

Each picture needs a full-size copy and one 800 px wide, which phones load:

```sh
cwebp -q 82 -m 6 in.png -o public/media/NAME.webp
cwebp -q 80 -m 6 -resize 800 0 in.png -o public/media/NAME-800.webp
```

A clip is an MP4 with a still of the same name, `NAME.webp`, to show before it plays. Moving its index to the front lets it start before it has fully loaded:

```sh
ffmpeg -i in.mp4 -an -c:v copy -movflags +faststart public/media/NAME.mp4
```

Then list it under its project in `src/content.js` with its width, height, a description for screen readers and a caption.

## Deploy

Pushing to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). This only had to be set up once, in the repo's Settings → Pages: source "GitHub Actions", custom domain `milanshaji.com`, and Enforce HTTPS.
