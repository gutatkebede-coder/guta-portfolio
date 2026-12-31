# GTKA Intelligence Portfolio

A responsive academic portfolio for Guta Teshome Kebede, focused on mathematics, scientific computation, and mathematics education. The site uses React, TypeScript, React Router, Vite, and custom CSS.

## Routes

Each destination is a distinct route with shared navigation and footer:

- Home (`/`)
- About (`/about`)
- Projects (`/projects`)
- Honors (`/honors`)
- Skills (`/skills`)
- Research (`/research`)
- Journey (`/journey`)
- Contact (`/contact`)

Journey also includes community and leadership work. Direct route visits and refreshes use the Vite SPA fallback locally and Vercel rewrites in deployment.

## Run locally

Install Node.js (LTS), then from the project directory run:

```sh
npm install
npm run dev
```

Vite prints the local development URL. The production bundle can be created with:

```sh
npm run build
npm run serve
```

Run static checks with:

```sh
npm run typecheck
npm run lint
```

## Update portfolio content

- Update verified identity, biography, and academic facts in `src/data/profile.ts`.
- Edit portfolio entries in `src/data/projects.ts`, `src/data/skills.ts`, `src/data/research.ts`, `src/data/journey.ts`, and `src/data/community.ts`.
- Configure available contact and social links in `src/data/social-links.ts`. Leave unknown addresses empty rather than publishing guessed contact details.
- The Projects page supports search and category filters. Research projects, publications, preprints, and notes can be added to `researchEntries`; certificates can be added to `certificates`.
- Edit the section components in `src/components/` to adjust narrative copy or layout.
- Shared colors, spacing, responsive rules, and focus styles live in `src/styles/globals.css`.
- Update site-wide title, description, and social preview metadata in `index.html`.

Only add project technologies, repositories, demos, or completion claims when they can be verified. Projects with limited implementation details are intentionally labeled as exploration or team experience.

## Contact form delivery

The contact form does not report success unless the configured service confirms the submission. To enable message delivery:

1. Create a form with Formspree and obtain its HTTPS endpoint.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_CONTACT_FORM_ENDPOINT` to the real endpoint, for example `https://formspree.io/f/your-form-id`.
4. Restart the development server or rebuild the site.

Without a real endpoint the form is hidden; all six direct contact options remain available. Do not commit `.env.local`.

## Build and deployment

The output of `npm run build` is written to `dist/`. `vercel.json` configures the Vite output and rewrites direct route requests to the SPA entry point. The local development and preview servers bind to `127.0.0.1`. Add a canonical URL only after a real production domain has been selected.

The preferred public portfolio URL is https://gutateshome.vercel.app; the original https://guta-portfolio.vercel.app remains an active alias. Use the intended GitHub repository with Vercel, use `npm run build` as the build command and `dist` as the output directory, and configure `VITE_CONTACT_FORM_ENDPOINT` in the Vercel project settings if contact-form delivery is enabled. `vercel.json` provides the SPA rewrite for direct visits to the portfolio routes.

## Contact verification

The six owner-provided contact platforms and professional email are configured in `src/data/social-links.ts`.

## GitHub repository

The intended repository is `https://github.com/gutatkebede-coder/guta-portfolio`. Publishing requires GitHub authentication and confirmation that the remote history is compatible; do not force-push over existing commits.

## Urji web answers (optional)

Urji is a unified AI assistant. It uses local public portfolio answers as an offline fallback. AI and web search are disabled until the required **server-only** Vercel environment variables are configured:

- `TAVILY_API_KEY` (optional): a dedicated free-plan Tavily key; omit to use Groq built-in browser search
- `GROQ_API_KEY`: a dedicated free-plan Groq key
- `URJI_WEB_ENABLED=true` only after confirming the selected providers are on free plans with billing disabled and testing web search

Never put API keys in the repository, client-side code, a VITE-prefixed variable, or a chat transcript. Add them in Vercel project settings, using sensitive environment variables, then redeploy. Smart Urji uses the more capable Groq GPT-OSS 120B, available on the free plan, and its documented browser_search tool when needed. Lexical/name-meaning questions route to general research, even when they contain Guta or Urji. The two site names have academic Oromo lexical references whose factual text and links are rendered from a verified record; AI selects applicable entries. Questions about other language traditions use general web research. The legacy web-only API can optionally use Basic Tavily Search for up to three sources. Only provider-returned source metadata supplies link destinations. There are no automatic paid retries; missing sources return an honest unavailable response. Urji has one smart question box. Only the current question goes to Groq; portfolio questions use AI to select exact public-only facts without web tools; the server renders fixed verified facts rather than invented model prose, general questions may use browser search, and local portfolio answers remain available if AI is unavailable. Visitors see a privacy notice before sending. Never enter sensitive data. Provider terms and free quotas apply. The process-local request throttling is supplementary, not a distributed hard usage cap. Keep paid billing disabled to prevent overage charges. If provider quotas run out, Urji displays an unavailable message and the original portfolio chat continues to work. Disable the web feature at any time by setting the enabled variable to false and redeploying.

Run non-network tests with `node scripts/test-portfolio-assistant.mjs` and `node scripts/test-urji-web.mjs`.

### Urji conversational upgrade and owner verification
The smart route accepts up to six recent sanitized conversation turns. Conversation stays in browser
memory; no transcript database is used. The owner login button is enabled only when a dedicated
GitHub OAuth app is configured on the canonical production site. Configure
`URJI_GITHUB_CLIENT_ID`, `URJI_GITHUB_CLIENT_SECRET`, and a high-entropy server-only
`URJI_OWNER_SESSION_SECRET` (at least 32 characters). Register the callback
`https://gutateshome.vercel.app/api/urji-owner?action=callback` in GitHub. Only the verified
owner account ID and GitHub login are accepted. No GitHub token is persisted, and the signed
owner session grants no access to private data or administrative features.
