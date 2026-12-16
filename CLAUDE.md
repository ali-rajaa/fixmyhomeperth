# FixMyHome Perth website

All-in-one home services (cleaning, home care, small fixes) for southern Perth.
Part of FixMy Group, sister site to FixMyPC Perth. Live at https://fixmyhomeperth.com.
Jekyll on GitHub Pages (deploy from branch `main`, root), Cloudflare DNS in front.
No staging: this repo is the live site. `launch: false` in `_config.yml` keeps every
page noindexed until launch day.

## Structure

| Path | Role |
|---|---|
| `_config.yml` | Site settings, contact details (placeholders), `launch` flag, `today_cutoff_hour` |
| `_data/services.yml` | Single source of truth for every service and price, partners, bundle builder |
| `_data/suburbs.yml` | Suburbs covered. `built: true` only once a suburb page exists |
| `_data/reviews.yml` | Real Google reviews only. Reviews block is hidden while empty |
| `_layouts/default.html` | Site shell: head, header, footer, mobile bar |
| `_includes/header.html`, `footer.html` | Shared fragments (never full pages) |
| `assets/css/main.css` | One stylesheet |
| `assets/js/home.js` | Homepage booking card, service tabs, bundle builder. Reads `window.FMH` |

## Hard rules (same as FixMyPC Perth)

- Prices are never typed into a page. They come from `_data/services.yml` only.
- Star rating and review count are never hardcoded, including titles, meta and schema.
  No self-reported AggregateRating schema.
- No pill, capsule, bubble or dot badges on labels or tags. Buttons and selectable
  controls may be rounded.
- No em dashes anywhere. Use hyphens.
- Never the owner's personal name in site copy. The business is "FixMyHome Perth".
- URLs: no `.html` in links, no trailing slash.
- Never link to a page that does not exist. Cross-links go through `built: true` flags.
- Quote forms offer only WhatsApp and Email as reply options, never a phone call.
- Facebook link in the footer only, never as a call to action.
- Licensed work (plumbing, electrical, gas, pest control, locks) is never bookable.
  It is referral only, under Partners.
- No fake reviews, ratings or testimonials. Sample content must never go live.

## CSS rules

- Class selectors only. Never an element selector inside a class scope.
- Define each selector once per media context. Add to the matching section.
- Touch targets at least 44px. Keep the reduced-motion, reduced-transparency and
  more-contrast blocks.

## Design

White background, glass surfaces, green palette (#1D9A58 main), Sora headings,
DM Sans body. Booking card is the first thing on the homepage and must fit the first
laptop screen. No small uppercase labels above section headings.

## Copy

Plain, short sentences, active verbs, an expert neighbour. Banned words: delve,
tapestry, beacon, revolutionize, transform, elevate, foster, testament, synergy,
paradigm shift, game-changer, cutting-edge, state-of-the-art, leverage, streamline,
holistic, dynamic, robust, empower, furthermore, moreover, notably, crucial, vital,
paramount, seamless. Banned phrasing: "no obligation", "no charge".

## Booking system (not built yet)

Lean and slot-only: customers pick a service, day and time slot, enter their details
and are confirmed instantly. The owner manages workers himself outside the system.
Planned on a Cloudflare Worker and database with Turnstile and Telegram alerts.
The booking form currently shows the confirmation and offers "Send to WhatsApp".
