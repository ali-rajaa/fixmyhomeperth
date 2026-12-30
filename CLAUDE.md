# FixMyHome Perth website

All-in-one home services (cleaning, home care, small fixes) across Perth, based in Perth.
Never say the business is based in Canning Vale, anywhere (site, schema, Google profile).
Part of FixMy Group, sister site to FixMyPC Perth. Live at https://fixmyhomeperth.com.
Jekyll on GitHub Pages (deploy from branch `main`, root), Cloudflare DNS in front.
No staging: this repo is the live site. `launch: false` in `_config.yml` keeps every
page noindexed until launch day.

## Structure

Same setup as FixMyPC Perth: data files drive the pages, one layout per cluster of
similar pages, `shell.css` sitewide plus one stylesheet per page or cluster.

| Path | Role |
|---|---|
| `_config.yml` | Site settings, contact details, `phone`/`abn`/`google_review_url` placeholders (blank hides them), `launch` flag, `today_cutoff_hour` |
| `_data/services.yml` | Single source of truth for every service and price, bundle builder |
| `_data/service_groups.yml` | Homepage services section: copy and photo for the three category cards (clean, care, fix). Blank `photo` shows the green panel. Photos go in `assets/img/services/` as 16:10 AVIF and WebP at 480, 800 and 1200 wide, named for what they show, no people in stock photos, `source:` notes where each came from |
| `_data/service_pages.yml` | The 8 service pages: homepage cards, header Services menu, /services. `built: true` only once the page exists |
| `_data/faqs.yml` | Every FAQ. Visible accordion and FAQPage schema both read it. `home: true` = on the homepage |
| `_data/suburbs.yml` | Suburbs covered, with `region`. `built: true` only once a suburb page exists |
| `_data/reviews.yml` | Real Google reviews only. Shows a -/5 placeholder while `rating` is blank |
| `_data/nav.yml` | Header, phone menu and footer links |
| `_data/home_truths.yml` | Home Truths article list. `built: false` shows "Coming soon" with no link |
| `_layouts/default.html` | Site shell: head (fonts, CSS, schema), header, footer, mobile bar. `css:` picks `assets/css/pages/<css>.css`, `js:` adds scripts |
| `_layouts/service.html` | Reusable service page template, `/services/<slug>` |
| `_layouts/truth.html` | One Home Truths article, `/home-truths/<slug>`. Start from `_templates/home-truth.html` |
| `_includes/` | Fragments only (never full pages): header, footer, page-head, quote-form, reviews-block, service-cards, service-groups, area-matrix, faq-list, faq-schema, business-schema, call-link, cta |
| `assets/css/shell.css` | Tokens, type scale, header, footer, shared components. Loaded first |
| `assets/css/pages/` | `home`, `hub` (services, reviews, areas, faq, bundles, home truths, 404), `service`, `legal` |
| `assets/js/site.js` | Every page: icons, Book/Quote buttons, quote form, bundle builder |
| `assets/js/home.js` | Homepage booking card only. Reads `window.FMH` |
| `assets/fonts/` | Self-hosted Sora and DM Sans, same files as FixMyPC Perth |
| `robots.txt`, `sitemap.xml` | Built by Liquid. The sitemap lists every page that `_includes/index-rules.html` lets into search, with the same clean URL as its canonical |
| `_includes/index-rules.html` | Which pages stay out of search: 404 always, `/reviews` until a review exists, `/home-truths` until a post is built. Read by the page head and the sitemap |
| `assets/img/og-image.png` | 1200x630 share card for every page. A page can set `og_image:` to use its own |

Pages: `/`, `/services`, `/services/<8 slugs>`, `/reviews`, `/service-areas`, `/faq`,
`/bundles`, `/home-truths`, `/terms`, `/privacy`, `/disclaimer`, 404.

## Workflow

- Every finished change is committed and pushed straight to `main`, which deploys
  live. Never push to any other branch.

## Hard rules (same as FixMyPC Perth)

- Prices are never typed into a page. They come from `_data/services.yml` only.
- Star rating and review count are never hardcoded, including titles, meta and schema.
  No self-reported AggregateRating schema.
- No pill, capsule, bubble or dot badges on labels or tags. Buttons and selectable
  controls may be rounded.
- No glow, ever. Buttons are flat solid colour: no gradients, no coloured or
  glowing shadows, no lift on hover. Hover only darkens the colour or border.
- No em dashes anywhere. Use hyphens.
- Never the owner's personal name in site copy. The business is "FixMyHome Perth".
- URLs: no `.html` in links, no trailing slash.
- Never link to a page that does not exist. Cross-links go through `built: true` flags.
- Quote forms offer only WhatsApp and Email as reply options, never a phone call.
- Facebook link in the footer only, never as a call to action.
- Licensed work (plumbing, electrical, gas, pest control, locks) is never bookable
  and never mentioned: no partner referrals, no "we don't do" copy about it.
- No fake reviews, ratings or testimonials. Sample content must never go live.
- Only claim what is true and in place. Call buttons fall back to WhatsApp while `phone`
  is blank. Insurance, police clearances and licences are never claimed until they are in place.
- Home Truths articles explain why a job matters, never how to do it yourself.

## CSS rules

- Class selectors only. Never an element selector inside a class scope.
- Define each selector once per media context. Add to the matching section.
- Touch targets at least 44px. Keep the reduced-motion, reduced-transparency and
  more-contrast blocks.

## Design

White background, glass surfaces, green palette (#1D9A58 main), Sora headings,
DM Sans body, FixMyPC Perth's type scale and spacing (1100px wrap, 6rem sections,
64px header, mobile standard at 720px). Header: white, sticky, 1px #E5E7EB border,
three zones (logo and name only | Services menu, Reviews, Service Areas, FAQ, centred |
WhatsApp secondary + Get a Free Quote, the one primary CTA in #15803D). Header buttons
44px tall, 8px radius. Under 1024px: logo, Get a Free Quote and a menu button that opens
the right-hand drawer. No Book Online in the header. Homepage layout follows the owner's
brief: header, hero (H1, CTAs, trust strip | Book online / Free quote box), reviews,
services hub, how it works, why us, service areas, FAQ, banner, NAP footer.
The booking card is in the hero and must fit a 1280x600 window, Confirm included.
No small uppercase labels above section headings.

## Copy

Plain, natural, casual English, like a friendly, honest local owner talking to a
neighbour. Easy reading level, short clear sentences, active verbs.

- No trade jargon. If a customer needs a term, explain it in five words or less.
- Sound like a real person: contractions (we're, you'll, don't, it's), casual
  phrasing. Never a corporate brochure, press release or stiff salesperson.
- Stick to concrete facts: what's wrong, how we fix it, how fast we get there,
  clear pricing and where we work.
- Write to the length the topic needs. No word-count targets or padding: length
  is not a ranking factor, and filler hurts helpfulness. Suburb pages and Home
  Truths land around 800 to 1,200 visible words because that's what the facts fill.
- No em dashes and no semicolons. Periods and commas. No emojis unless asked.
- No forced lists of three and no symmetrical contrast lines ("It's not just a
  repair, it's an investment").
- Banned words: delve, tapestry, testament, realm, landscape, game-changer,
  revolutionary, revolutionize, seamless, elevate, foster, harness, leverage,
  utilize, crucial, vital, holistic, robust, cutting-edge, tailored, bespoke,
  turnkey, meticulous, paramount, navigate, ensure, beacon, transform, synergy,
  paradigm shift, state-of-the-art, streamline, dynamic, empower, furthermore,
  moreover, notably.
- Banned openers and filler: "in today's fast-paced world", "it's important to
  note", "it's worth noting", "at the end of the day", "that being said", "look
  no further", "whether you're a... or a...", "rest assured", "unlock the power of".
- Banned sales fluff: "peace of mind", "elevate your living space", "transform
  your home", "exceed expectations", "one-stop shop", "top-notch", "second to
  none", "pride ourselves on", "no obligation", "no charge".
- Exception: the Australian Consumer Law guarantee text in the terms is the
  mandatory wording and stays exactly as written.
- Legal pages give email as the only contact, never WhatsApp.

## Booking system (not built yet)

Lean and slot-only: customers pick a service, day and time slot, enter their details
and are confirmed instantly. The owner manages workers himself outside the system.
Planned on a Cloudflare Worker and database with Turnstile and Telegram alerts.
Now: Confirm Booking posts to Web3Forms (`booking_api` and `booking_key` in
`_config.yml`, same key as FixMyPC Perth), which emails the booking, and the ticket
says "You're booked in". If sending fails it says "Almost booked" and offers
WhatsApp and email. The Worker replaces Web3Forms by changing `booking_api`; it
answers `{ "ref": "FMH-1234" }`. A mobile number is required on every booking.
