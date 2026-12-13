# InvisiCue website

Marketing site for [invisicue.com](https://invisicue.com). Next.js 16 (App Router) + Tailwind CSS 4, fully static except the waitlist API.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production build
```

## Pages

| Route | What it is |
|---|---|
| `/` | Home: hero + waitlist, product preview, features, live answers, how it works, use cases, comparison, privacy, pricing, FAQ |
| `/download` | macOS and Windows requirements, setup steps, waitlist (download buttons go live Dec 22) |
| `/pricing` | Free / Pro / Team plans + FAQ |
| `/blog`, `/blog/[slug]` | Blog index and 3 posts (content in `src/lib/posts.ts`), RSS at `/blog/rss.xml` |
| `/security`, `/about`, `/contact` | Trust, company and contact pages |
| `/privacy-policy`, `/terms`, `/acceptable-use`, `/cookie-policy` | Legal pages |

## SEO and AI-readability
- Server-rendered HTML for every page, one `<h1>` per page, semantic sections, descriptive alt text
- Per-page titles, descriptions and canonical URLs via the Metadata API
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, generated Open Graph image
- JSON-LD: Organization, WebSite, SoftwareApplication (with offers), FAQPage, BlogPosting, BreadcrumbList
- `public/llms.txt`: a plain summary of the site for AI assistants

## Edit content
- Site-wide facts, emails, social links and FAQ: `src/lib/site.ts`
- Pricing plans: `src/components/Pricing.tsx`
- Blog posts: `src/lib/posts.ts` (add an object; sitemap, RSS and llms.txt list need the new slug)

## Early access (Google Form)
Every "Join the waitlist" button on the site (header, hero, final call to action, download page, blog posts, pricing) goes to the **InvisiCue Early Access** Google Form:
https://docs.google.com/forms/d/e/1FAIpQLSd_WG1wlNzw5zkybcaJoFalhI3qAa_vdoxkDDZFUXF20U5LCw/viewform

The form URL and the email question ID live in `src/lib/site.ts` (`EARLY_ACCESS_FORM`, `entry.1026727836`). Responses are in the form's Responses tab; link it to a Google Sheet from there.

`src/app/api/waitlist/route.ts` is no longer used by the site. It's kept in case you later switch to a webhook (set `WAITLIST_WEBHOOK_URL`), and can be deleted.

## Deploy
Push to GitHub and import into Vercel (zero config), then point invisicue.com at it. 

## Before going live, confirm
- Pricing ($19 Pro, $29 Team) and plan limits
- Contact inboxes exist: hello@, privacy@, legal@, security@invisicue.com
- Legal pages: governing law (India, New Delhi courts) and policies reviewed by a lawyer
- Product claims (no audio stored by default, disclosure feature, supported OS versions) match the app
