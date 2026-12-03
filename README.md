# Tamanna Verma — Personal Portfolio

Recruiter-focused developer portfolio for **Tamanna Verma**, third-year B.Tech (AI & Data Science) student at LNCT Group of Colleges, Bhopal seeking Software Engineer, Backend Developer, or AI/ML Intern roles.

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Serverless API:** One Vercel serverless function (`/api/github`) querying GitHub's GraphQL `contributionsCollection`
- **Data-Driven Content:** All profile, projects, skills, certificates, and experience data live in `src/data/*.json`

---

## Run Locally

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — Start Vite dev server (also serves `/api/github` locally if `GITHUB_TOKEN` is exported in your shell)
- `npm run lint` — Run ESLint across the repository
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

---

## Environment Variables

Copy `.env.example` to `.env.local` for local serverless testing (never commit any `.env` file):

```bash
GITHUB_TOKEN=your_read_only_github_token
GITHUB_USERNAME=tamanna-tech-brain
```

- `GITHUB_TOKEN`: Read-only GitHub personal access token (public data scope) used exclusively on the server inside `/api/github`. Never expose it with `VITE_` prefixes or in client code.
- `GITHUB_USERNAME`: Defaults to `tamanna-tech-brain`.

> **GitHub Activity Note:** The contribution graph reflects commits to the **default branch** made with the email address linked to your GitHub account. If `GITHUB_TOKEN` is missing or the API fails, the UI falls back cleanly to a static link to your GitHub profile.

---

## How to Edit Content (`src/data/*.json`)

All copy, links, and metadata are separated into `src/data/`:

- `src/data/profile.json` — Name, headline, rotating roles, education, bio, resume flag, DOM-obfuscated email parts, social URLs, and SEO metadata
- `src/data/projects.json` — Ordered project entries (first featured entry is Nagrik Sathi), tech chips, role badges, live/API/source URLs, and screenshot slots
- `src/data/skills.json` — Categorized skills with honest proficiency labels (no arbitrary percentages)
- `src/data/certificates.json` — Certificates with issuer, date, optional badge, `image`, and `credentialUrl`
- `src/data/experience.json` — Internships, awards, and hackathon participation

### Adding Your Profile Photo & Resume

1. Place your portrait photo at `public/images/profile.jpg`.
2. In `src/data/profile.json`, update `photo.src` to `"/images/profile.jpg"` and `photo.isPlaceholder` to `false`.
3. Place your resume PDF at `public/Tamanna_Verma_Resume.pdf`.
4. In `src/data/profile.json`, set `resume.ready` to `true`.

### Adding a Certificate

1. Save your certificate image (`.png` / `.jpg` / `.webp`) or `.pdf` inside `public/images/certificates/` (e.g. `public/images/certificates/vibe-coding.png`).
2. Open `src/data/certificates.json` and update the matching entry (or append a new object):
   ```json
   {
     "id": "unique-cert-id",
     "title": "Certificate Title",
     "issuer": "Issuing Organization",
     "date": "Month Year",
     "badge": "Optional Highlight",
     "image": "/images/certificates/vibe-coding.png",
     "credentialUrl": "https://verification-link.example.com"
   }
   ```
   Images display inside the modal viewer; `.pdf` paths render inside an embedded `<iframe>`.

### Adding Your Contact Email Safely

1. Open `src/data/profile.json`.
2. Replace `contact.email.userParts` (e.g. `["yourname"]`) and `contact.email.domainParts` (e.g. `["gmail", "com"]`).
3. Set `contact.email.isTodo` to `false`.

---

## Deploy to Vercel (Step-by-Step)

1. **Push this repository to GitHub:**
   ```bash
   git add .
   git commit -m "Build Tamanna Verma developer portfolio"
   git branch -M main
   git push -u origin main
   ```
   *(Verify `.env*` files are not staged — `.gitignore` excludes them while keeping `.env.example`.)*

2. **Import into Vercel:**
   - Go to [vercel.com/new](https://vercel.com/new) and import `tamanna-tech-brain/Tamanna_verma_portfolio`.
   - Framework Preset: **Vite** (detected automatically via `vercel.json`).
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Set Environment Variables in Vercel:**
   - Open **Project Settings → Environment Variables**.
   - Add `GITHUB_TOKEN` (paste a read-only public GitHub token).
   - Optionally add `GITHUB_USERNAME` = `tamanna-tech-brain`.
   - Apply to **Production** (and Preview if desired), then click **Save**.

4. **Deploy & Update Canonical Domain:**
   - Trigger a deployment so Vercel assigns your live URL (e.g. `https://tamanna-verma-portfolio.vercel.app`).
   - Replace `TODO-YOUR-PORTFOLIO.vercel.app` in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `src/data/profile.json`, then push to redeploy.
