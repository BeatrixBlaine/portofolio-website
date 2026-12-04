# Portfolio: Muhammad Irsyad Ibrahim

Next.js (App Router) + TypeScript + Tailwind CSS 3 portfolio, converted from the Stitch export.
Dark-first design system: Space Grotesk, Geist and Geist Mono on a navy canvas with indigo accents.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run typecheck
```

Requires Node 18.18+ (Node 20+ recommended).

## Routes

| Route | What it is |
| --- | --- |
| `/` | Hero, About, Projects, Learning Journey, Skills, Contact |
| `/projects/nawasenahost` | NawasenaHost case study |
| `/projects/blond-bakery` | Blond the Bakery case study |

The Stitch desktop and mobile pages are merged into single responsive pages (Tailwind breakpoints), so there is
one component tree instead of six HTML files.

## Where to edit things

| I want to change... | Edit |
| --- | --- |
| Name, email, phone, GitHub, LinkedIn, CV path | `src/data/site.ts` |
| Project text, tech chips, highlights, skills, learning journey | `src/data/projects.ts` |
| Case-study screenshots | `public/images/` (and the `preview` block in `projects.ts`) |
| Colours, fonts, spacing | `tailwind.config.ts` (tokens from the Stitch design system) |
| The CV file | replace `public/Muhammad_Irsyad_Ibrahim_CV.pdf` (keep the filename, or update `site.cv`) |
| Add a new case study | add an object to `caseStudies` in `projects.ts`; the page is generated automatically |

## Notes

- **Download CV** buttons link to `/Muhammad_Irsyad_Ibrahim_CV.pdf` in `public/`.
- **Contact form** needs no backend: submitting opens the visitor's email app with the message prefilled. To send
  directly from the site, replace `handleSubmit` in `src/components/sections/ContactForm.tsx` with a request to an
  API route (Resend, Formspree, etc.).
- **Icons** use the Material Symbols font loaded from Google Fonts in `src/app/layout.tsx`.
- Set `NEXT_PUBLIC_SITE_URL` (for example in Vercel) so Open Graph URLs resolve to your real domain.
- Deploy: push to GitHub and import the repo in Vercel. No extra configuration is needed.
