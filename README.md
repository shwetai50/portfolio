# Shweta Ingole, software tester

A portfolio where bugs break the page and small drones find, report, fix and retest them.

Live address once deployed: https://shwetai50.github.io/portfolio/

## Run it

```sh
pnpm install
pnpm dev
```

Then open http://localhost:4321/portfolio/

`pnpm build` checks the code and builds the site into `dist/`. `pnpm preview` serves that build.

## Change the content

| To change | Edit |
| --- | --- |
| Summary, job, projects, certifications, contact | `src/data/resume.ts` |
| The twelve skills and their beetles | `src/data/skills.ts` |
| Photo, with the background cut out | `src/assets/photo-cutout.webp` |
| Certificate pictures | `src/assets/certificates/` |
| Picture shown when the site is shared | `public/preview.jpg` |
| Resume behind the download button | `resume/ShwetaIngole_automation_testing_resume.pdf` |
| Colours and layout | `src/styles/global.css` |

## Deploy

1. On GitHub, open the repository's Settings, then Pages, and set Source to **GitHub Actions**.
2. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and deploys the site.

If the repository gets a new name, change `base` in `astro.config.mjs` to match.
