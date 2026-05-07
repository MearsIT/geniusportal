---
title: "feat: UCAS Apprenticeship Aggregator"
type: feat
status: active
date: 2026-05-07
---

# feat: UCAS Apprenticeship Aggregator

## Overview

Build a standalone web app deployed on Cloudflare Workers that lets users search and browse UCAS apprenticeship listings without navigating the UCAS website. The app queries UCAS's publicly-accessible Algolia search index client-side and presents results in a Material Design 3-inspired interface with sidebar filters, card grid, favourites, and shareable search URLs.

---

## Problem Frame

Searching for apprenticeships on UCAS requires navigating their full website with its Gigya SSO layer, heavy page loads, and dense layout. The UCAS apprenticeship data is backed by Algolia with a public search-only API key, making it possible to build a lighter, faster standalone search experience. The app targets the user and their friends who want a quicker way to find and compare apprenticeship opportunities.

---

## Requirements Trace

- R1. Search apprenticeships by keyword against the UCAS Algolia index (`d10prod_apprenticeships`)
- R2. Filter results by Region, Industry, Apprenticeship Level, Nation, Sector, and Vacancy Type (Algolia facets)
- R3. Sort results by relevance, date posted, and closing date
- R4. Display key data per listing: title, employer, location, salary, level, closing date, description
- R5. Link out to the full UCAS vacancy page for applications
- R6. Save/unsave favourites using localStorage
- R7. Share search state via URL parameters so users can send links with filters pre-applied
- R8. Responsive design that works on mobile and desktop
- R9. Deploy on Cloudflare Workers using React Router v7 Framework Mode

---

## Scope Boundaries

- No user authentication or accounts -- favourites are localStorage-only
- No backend data persistence -- all search happens client-side via Algolia
- No notifications or alerts for new listings
- No scraping of pages not exposed through the Algolia API
- No integration with Unifrog or other job boards (deferred)
- No application form -- "Apply" links to the UCAS vacancy page

### Deferred to Follow-Up Work

- Multi-source aggregation (Unifrog, other apprenticeship boards)
- Push notifications or email alerts for new listings matching saved searches
- Server-side caching or proxy layer for rate limiting resilience

---

## Context & Research

### Relevant Code and Patterns

- This is a greenfield project with no existing codebase
- React Router v7 Framework Mode provides file-based routing, SSR, and Vite-powered builds
- Cloudflare Workers deployment via `@cloudflare/vite-plugin` with `workers/app.ts` entry point
- Algolia JS SDK v5 `liteClient` for search-only client-side usage (~3.5KB smaller than full client)
- Design reference: Material Design 3 color system with purple primary, teal secondary, amber tertiary; Newsreader headlines + Inter body text; card grid layout with sidebar filters

### External References

- React Router Framework + Cloudflare guide: https://developers.cloudflare.com/workers/framework-guides/web-apps/react-router/
- Cloudflare starter template: `cloudflare/templates/react-router-starter-template`
- Algolia JS SDK v5 docs: https://www.algolia.com/doc/api-client/getting-started/install/javascript/
- UCAS Algolia index: `d10prod_apprenticeships` on app ID `Y3QRV216KL`

---

## Key Technical Decisions

- **Client-side Algolia calls, no backend proxy**: The API key (`c0f72e5c62250ac258c2cf4a3896c19d`) is a public search-only key with `search` ACL. Exposing it client-side is the intended usage pattern. This avoids the complexity of a server-side proxy while keeping the Cloudflare Worker as a thin SSR layer only.
- **Algolia `liteClient` over full client**: The lite client is search-only and significantly smaller in bundle size. No management APIs are needed.
- **React Router `useSearchParams` for shareable URLs**: Search state (query, filters, page, sort) syncs to URL params so users can bookmark or share filtered views. This leverages React Router's built-in URL state management.
- **localStorage for favourites**: No server persistence needed for v1. A simple key-value store keyed by vacancy ID.
- **Material Design 3 design tokens in Tailwind**: Custom Tailwind theme extending the default with MD3 color surface/container system, matching the provided design reference.
- **Google Material Symbols for icons**: Matches the design reference's icon system via the `material-symbols-outlined` font.

---

## Open Questions

### Resolved During Planning

- **Is the Algolia API key safe client-side?** Yes -- it is a public search-only key scoped to `search` ACL. It cannot modify indices, settings, or keys. This is the standard Algolia pattern for public search.
- **Do we need SSR or is SPA sufficient?** SSR is required by the Cloudflare Vite plugin (SPA mode not supported). React Router Framework Mode with `ssr: true` handles this automatically.

### Deferred to Implementation

- **Exact Algolia response field mapping**: The full set of available fields in each hit depends on what UCAS has indexed. The implementation should log a sample response and map the relevant fields. Key fields identified from the brainstorm: `Title`, `EmployerName`, `Salary`, `Industry`, `Sector`, `ApprenticeshipLevel`, `VacancyReference`, `DatePosted`, `ClosingDate`, `StartDate`, `UcasVacancyUrl`, `VacancyUrl`, `GeneralDescription`, `Addresses.Region`, `Addresses.Locality`, `Promoted`, `Employer.Name`, `Owner.Name`.
- **Pagination limit**: Algolia caps at 1,000 total hits retrievable per query. If the index grows large, the UI should handle this gracefully.

---

## Output Structure

```
ucas-agg/
  app/
    components/
      Card.tsx                  # Apprenticeship result card
      FilterSidebar.tsx         # Faceted filter panel
      Pagination.tsx            # Page navigation
      SearchBar.tsx             # Search input with debounce
      BookmarkButton.tsx        # Favourite toggle
      Layout.tsx                # Shared page layout (nav + footer)
    hooks/
      useAlgoliaSearch.ts       # Algolia search hook
      useFavourites.ts          # localStorage favourites hook
      useSearchState.ts         # URL param sync hook
    lib/
      algoliaClient.ts          # Algolia liteClient singleton
      favourites.ts             # localStorage read/write helpers
      types.ts                  # TypeScript interfaces for search data
    routes/
      home.tsx                  # Main search page
      favourites.tsx            # Saved favourites page
    app.css                     # Global styles + MD3 design tokens
    entry.server.tsx            # SSR entry (from template)
    root.tsx                    # Root layout route
    routes.ts                   # Route configuration
  public/
    favicon.ico
  workers/
    app.ts                      # Cloudflare Worker entry point (from template)
  react-router.config.ts        # SSR + Cloudflare future flags
  vite.config.ts                # Cloudflare + React Router + Tailwind plugins
  wrangler.json                 # Cloudflare Worker config
  tsconfig.json
  tsconfig.cloudflare.json
  tsconfig.node.json
  worker-configuration.d.ts
  package.json
  .gitignore
```

---

## High-Level Technical Design

> *This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce.*

```mermaid
sequenceDiagram
    participant U as User Browser
    participant CF as Cloudflare Worker (SSR)
    participant AL as Algolia API

    U->>CF: GET /?q=IT&region=London
    CF-->>U: HTML shell (SSR)
    U->>AL: POST /1/indexes/d10prod_apprenticeships/query
    Note right of U: Client-side Algolia call<br/>with searchParams: query, facets,<br/>filters, page, hitsPerPage
    AL-->>U: { hits, facets, nbHits, nbPages }
    Note right of U: React renders results grid<br/>from client-side data
    U->>U: Sync search state to URL params
```

**Data flow**: The Cloudflare Worker serves the SSR HTML shell. On the client, Algolia is queried directly. All search/filter/sort state lives in React state synced to URL params. No server-side data fetching occurs.

**Filter state model**: URL search params map directly to Algolia query params:
- `q` -> `query`
- `region` -> `filters: Addresses.Region:"<value>"`
- `level` -> `filters: Level.ApprenticeshipType:"<value>"`
- `industry` -> `filters: Industry:"<value>"`
- `nation` -> `filters: Level.Nation:"<value>"`
- `sector` -> `filters: Sector:"<value>"`
- `page` -> `page`
- `sort` -> Algolia `sortIndex` or `relevancy`/`date`/`closingDate`

---

## Implementation Units

- [x] U1. **Project scaffolding and design tokens**

**Goal:** Initialize the React Router v7 Framework project with Cloudflare Workers deployment, Tailwind CSS, and the Material Design 3 design token system from the provided reference.

**Requirements:** R9

**Dependencies:** None

**Files:**
- Create: `package.json`
- Create: `react-router.config.ts`
- Create: `vite.config.ts`
- Create: `wrangler.json`
- Create: `workers/app.ts`
- Create: `app/entry.server.tsx`
- Create: `app/root.tsx`
- Create: `app/routes.ts`
- Create: `app/app.css`
- Create: `app/routes/home.tsx` (placeholder)
- Create: `tsconfig.json`, `tsconfig.cloudflare.json`, `tsconfig.node.json`
- Create: `worker-configuration.d.ts`
- Create: `.gitignore`

**Approach:**
- Scaffold via `npm create cloudflare@latest` with `--framework=react-router` to get the canonical Cloudflare + React Router template (includes `workers/app.ts`, `wrangler.json`, `worker-configuration.d.ts`, split tsconfigs)
- Add `tailwindcss` via `@tailwindcss/vite` plugin in `vite.config.ts`
- Port the MD3 color system from the reference: purple primary (#4648d4), teal secondary (#006b5f), amber tertiary (#904900), surface/container hierarchy, all the semantic color tokens
- Configure Google Fonts (Newsreader + Inter) and Material Symbols via CSS `@import` in `app.css`
- Set up the custom Tailwind theme with the reference's custom `fontFamily`, `fontSize`, `borderRadius`, and `spacing` tokens
- Verify `npm run dev` starts the Cloudflare Workers local dev server and the placeholder route renders

**Patterns to follow:**
- Cloudflare starter template structure (`cloudflare/templates/react-router-starter-template`)
- `workers/app.ts` fetch handler pattern from the template

**Test scenarios:**
- Happy path: `npm run dev` starts without errors and serves the placeholder page
- Happy path: `npm run build` completes and produces `build/client/` and `build/server/` output

**Verification:**
- Dev server starts and renders the placeholder route at `http://localhost:8788`
- Build completes without TypeScript or Vite errors
- Tailwind classes resolve correctly (MD3 colors apply)

---

- [x] U2. **Algolia client and TypeScript types**

**Goal:** Set up the Algolia liteClient singleton, define TypeScript interfaces for the apprenticeship data, and build a custom `useAlgoliaSearch` hook that manages search state, loading, error, and pagination.

**Requirements:** R1, R3

**Dependencies:** U1

**Files:**
- Create: `app/lib/algoliaClient.ts`
- Create: `app/lib/types.ts`
- Create: `app/hooks/useAlgoliaSearch.ts`
- Create: `app/hooks/useSearchState.ts`

**Approach:**
- Create `algoliaClient.ts` with a module-scoped `liteClient` from `algoliasearch/lite` initialized with app ID `Y3QRV216KL` and search key from `import.meta.env.VITE_ALGOLIA_SEARCH_KEY` (with the actual key as fallback default)
- Define TypeScript interfaces in `types.ts`: `ApprenticeshipHit` (title, employer, salary, dates, URLs, addresses, level, sector, industry, promoted flag, etc.), `SearchParams` (query, filters, page, sort), `SearchState` (results, loading, error, facets)
- Build `useAlgoliaSearch` hook: accepts `SearchParams`, calls `client.searchSingleIndex` with index `d10prod_apprenticeships`, returns `{ hits, facets, nbHits, nbPages, loading, error }`. Include debounced query (300ms for text input, immediate for facet/pagination changes). Request facets: `Addresses.Region`, `Industry`, `Level.ApprenticeshipType`, `Level.Nation`, `Sector`, `VacancyType`.
- Build `useSearchState` hook: reads/writes URL search params via React Router's `useSearchParams`. Provides a `searchParams` object derived from URL that maps to Algolia params. Updates URL on state change without full page reload.

**Patterns to follow:**
- Algolia v5 `searchSingleIndex` API pattern
- React Router `useSearchParams` for URL-driven state

**Test scenarios:**
- Happy path: hook returns hits array and facets when queried with a real term (e.g., "IT")
- Happy path: URL params update when search query changes, and URL params are read on page load
- Edge case: empty query returns all listings (Algolia default behavior)
- Edge case: query with no matches returns empty hits array with `nbHits: 0`
- Error path: network failure sets `error` state and `loading` returns to false
- Integration: debounced text input does not fire on every keystroke; facet toggle fires immediately

**Verification:**
- Can perform a search from a test page and see results logged to console
- URL bar updates with search params on state change
- Refreshing the page restores the previous search state from URL

---

- [x] U3. **Search page layout with filters and results grid**

**Goal:** Build the main search page with the MD3-inspired layout: top nav bar, sidebar filter panel, results grid, and pagination. Wire up the Algolia search hook so typing and filtering produces real results.

**Requirements:** R1, R2, R3, R4, R8

**Dependencies:** U2

**Files:**
- Modify: `app/routes/home.tsx`
- Create: `app/components/Layout.tsx`
- Create: `app/components/SearchBar.tsx`
- Create: `app/components/FilterSidebar.tsx`
- Create: `app/components/Pagination.tsx`

**Approach:**
- `Layout.tsx`: Fixed top nav with app name/logo, nav links (Search, Favourites), and responsive mobile menu. Footer with attribution. Uses MD3 surface colors and border tokens.
- `SearchBar.tsx`: Text input with search icon, integrated into nav on desktop, full-width on mobile. Debounced input connected to `useSearchState`.
- `FilterSidebar.tsx`: Sticky sidebar (desktop) / collapsible drawer (mobile). Sections for each facet:
  - Region: checkbox list populated from Algolia `facets.Addresses.Region`
  - Apprenticeship Level: checkbox list from `facets.Level.ApprenticeshipType`
  - Industry: checkbox list from `facets.Industry`
  - Nation: checkbox list from `facets.Level.Nation`
  - Sector: checkbox list from `facets.Sector`
  - Vacancy Type: checkbox list from `facets.VacancyType`
  - "Reset All" button to clear all filters
  - Facet values with 0 count are hidden
- `Pagination.tsx`: Page buttons from Algolia `nbPages`. Previous/next arrows, current page highlighted, ellipsis for large ranges.
- `home.tsx` route: Composes Layout + SearchBar + FilterSidebar + results area. On initial load, fires a default search (empty query, page 0). Sort dropdown (relevance, date posted, closing date) in the results header.
- Responsive: sidebar collapses to a filter drawer on mobile (< `md` breakpoint) with a toggle button. Grid goes from 2-column (`lg`) to 1-column on mobile.

**Patterns to follow:**
- The provided HTML reference for layout structure (nav, sidebar, grid, pagination)
- MD3 color tokens for all surfaces, borders, and text colors

**Test scenarios:**
- Happy path: typing "IT" in search bar shows filtered results after debounce
- Happy path: selecting a region filter narrows results; facet counts update
- Happy path: pagination loads next page of results
- Happy path: sort dropdown re-sorts results
- Edge case: no results shows an empty state message
- Happy path: mobile filter drawer opens/closes, filters apply correctly
- Integration: changing any filter updates the URL, and the URL is the source of truth on page load

**Verification:**
- Full search -> filter -> sort -> paginate flow works end-to-end with real Algolia data
- URL params reflect all active search state
- Mobile layout renders correctly (sidebar hidden, grid single-column)

---

- [x] U4. **Apprenticeship card component**

**Goal:** Build the result card component that displays key apprenticeship details in a visually scannable format, with a bookmark/favourite button and an "Apply" link to UCAS.

**Requirements:** R4, R5, R6

**Dependencies:** U2, U3

**Files:**
- Create: `app/components/Card.tsx`
- Create: `app/components/BookmarkButton.tsx`

**Approach:**
- `Card.tsx`: Grid item matching the reference card style. Content:
  - Top-right: `BookmarkButton` (outlined/filled toggle)
  - Icon + title row: industry-specific icon (or generic briefcase) + vacancy title (headline-md) + employer name (label-sm, secondary color)
  - Description: 2-line clamp of `GeneralDescription` (stripped of HTML tags)
  - Info tags row: salary (payments icon), level (school icon), closing date (event icon), location (location_on icon). Tags that are days-away use color coding (red if < 7 days, amber if < 30 days).
  - Footer: closing date or "Apply on UCAS" button linking to `UcasVacancyUrl`
  - Hover: shadow elevation, title color transitions to primary
  - Promoted listings: subtle highlighted border or badge
- `BookmarkButton.tsx`: Heart/bookmark icon that toggles `localStorage` save for the vacancy ID. Uses `useFavourites` hook. Visual state: outlined when not saved, filled primary color when saved.
- Build `useFavourites` hook (`app/hooks/useFavourites.ts`): reads/writes a Set of vacancy IDs to `localStorage` key `"ucas-favourites"`. Provides `isFavourited(id)`, `toggleFavourite(id)`, `allFavourites` array.
- Build `favourites.ts` helpers (`app/lib/favourites.ts`): `getFavourites(): Set<string>`, `addFavourite(id)`, `removeFavourite(id)`, `clearFavourites()`.

**Patterns to follow:**
- Card structure from the provided HTML reference
- MD3 card styling: `bg-surface-container-lowest`, `border border-outline-variant`, `rounded-xl`, `hover:shadow-lg`

**Test scenarios:**
- Happy path: card renders title, employer, description (2-line clamp), salary, level, closing date, location
- Happy path: "Apply" link opens the correct UCAS vacancy URL in a new tab
- Happy path: bookmark button toggles save/unsave; persisted across page refresh
- Edge case: card with missing salary/level/date shows graceful fallback (e.g., "Salary not specified")
- Edge case: closing date in the past shows "Closed" state (dimmed card, disabled apply button)

**Verification:**
- Cards render in the grid with real Algolia data
- Bookmark toggle persists across browser refresh
- All card links are correct and open in new tabs

---

- [x] U5. **Favourites page**

**Goal:** Build a dedicated page that displays all saved favourite apprenticeships, pulled from localStorage.

**Requirements:** R6

**Dependencies:** U4

**Files:**
- Create: `app/routes/favourites.tsx`
- Modify: `app/routes.ts` (add route)

**Approach:**
- Register a `/favourites` route in `routes.ts`
- `favourites.tsx`: Reads saved vacancy IDs from `useFavourites`, fetches those specific apprenticeships from Algolia (using `filters: "objectID:id1 OR objectID:id2 OR ..."`), renders them using the same `Card.tsx` component
- Shows an empty state when no favourites are saved ("No saved apprenticeships yet. Search and bookmark listings to save them here.")
- Link to the favourites page from the nav bar

**Patterns to follow:**
- Same grid layout as the search page for visual consistency
- Reuse `Card.tsx` component

**Test scenarios:**
- Happy path: favourited items appear on the favourites page
- Happy path: un-favouriting an item on the search page removes it from the favourites page
- Edge case: Algolia object may have been deleted/updated -- handle gracefully (show what data we have or a "listing removed" placeholder)
- Edge case: no favourites shows empty state

**Verification:**
- Navigate to /favourites, see saved items
- Remove a favourite, refresh favourites page, item is gone

---

- [x] U6. **URL state, polish, and deployment**

**Goal:** Finalize URL-driven search state, add loading/error states, polish transitions, and verify Cloudflare deployment.

**Requirements:** R7, R8, R9

**Dependencies:** U3, U4, U5

**Files:**
- Modify: `app/routes/home.tsx`
- Modify: `app/components/Layout.tsx`
- Modify: `vite.config.ts` (if needed)

**Approach:**
- Ensure all search state (query, filters, page, sort) is fully URL-driven. Shareable URL example: `/?q=IT&region=London&level=Advanced&page=2&sort=date`
- Add skeleton loading state for the card grid (pulsing placeholder cards) while Algolia fetches
- Add error state with retry button if Algolia call fails
- Add page transition animations (subtle fade)
- Add a `<head>` meta tags: title, description, Open Graph tags for shared URLs
- Add a favicon (use a UCAS-related or generic apprenticeship icon)
- Test `wrangler deploy` or `npm run deploy` flow
- Add `VITE_ALGOLIA_APP_ID` and `VITE_ALGOLIA_SEARCH_KEY` to `wrangler.json` `vars` section (note: client-side env vars go in Vite's `.env` or `wrangler.json` secrets; for a public search key, `.dev.vars` for local and `wrangler secret put` for production, or simply hardcoded since the key is public)

**Patterns to follow:**
- React Router `useSearchParams` for URL state management
- MD3 loading states (surface-variant pulsing skeletons)

**Test scenarios:**
- Happy path: copying the URL from one browser and pasting in another restores the exact same search state
- Happy path: loading skeleton shows during fetch, replaced by real cards
- Error path: network error shows error UI with retry button; retry succeeds
- Happy path: `wrangler deploy` deploys successfully and the app works on the Cloudflare Workers URL
- Integration: mobile responsive test -- full flow on a narrow viewport (search, filter, bookmark, check favourites)

**Verification:**
- Share a search URL with a friend -- they see the same filtered results
- Deployed app works on Cloudflare Workers URL
- No console errors in production
- Lighthouse audit: performance > 80, accessibility > 90

---

## System-Wide Impact

- **Interaction graph:** This is a greenfield app with no existing interaction graph to affect.
- **Error propagation:** Algolia API errors are caught in the `useAlgoliaSearch` hook and surfaced as error state in the UI. The SSR layer (Cloudflare Worker) does not call Algolia -- all search is client-side, so server errors are limited to SSR rendering failures (handled by React Router's `ErrorBoundary`).
- **State lifecycle risks:** localStorage favourites are per-browser and can be cleared by the user. No data loss concern since favourites are bookmarks, not primary data. No duplicate or partial-write concerns.
- **API surface parity:** N/A -- greenfield project.
- **Integration coverage:** The critical integration point is the Algolia API contract. The Algolia SDK handles HTTP, retry, and error parsing. The main risk is the response shape changing if UCAS updates their index schema -- mitigated by TypeScript interfaces that will catch missing fields at build time.

---

## Risks & Dependencies

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| UCAS rotates the Algolia search API key | Low | High | Monitor; key is embedded in client bundle. Would need a rebuild. Could move to env var for faster rotation. |
| Algolia index schema changes (field names added/removed) | Low | Medium | TypeScript interfaces catch at build time. Log sample responses during implementation to document actual shape. |
| Rate limiting on public Algolia key | Low | Medium | Algolia public keys typically have generous rate limits for search. Debouncing text input reduces request volume. |
| Cloudflare Workers cold start latency | Low | Low | Workers have minimal cold start. SSR is fast for this app size. |

---

## Documentation / Operational Notes

- Algolia API key is public and embedded in client bundle -- this is intentional and standard for Algolia search-only keys
- No database, no secrets to manage in Cloudflare Workers env (for v1)
- Deployment via `npm run deploy` (wrangler) -- no CI/CD pipeline needed initially
- Cloudflare Workers free tier: 100,000 requests/day, which is sufficient for personal/friends use

---

## Sources & References

- UCAS apprenticeship search: https://www.ucas.com/apprenticeships
- Algolia API endpoint: `https://y3qrv216kl-dsn.algolia.net/1/indexes/*/queries`
- Cloudflare React Router guide: https://developers.cloudflare.com/workers/framework-guides/web-apps/react-router/
- Design reference: Material Design 3 style provided by user (GeniusPortal HTML)
