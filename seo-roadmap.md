# iptvplayplus.com: ranking roadmap

Written 23 December 2026. Replaces the 19 December version.
Based on: Search Console (24 Nov to 23 Dec), a crawl of all 190 live URLs, 10 URL inspections, live Google results, a backlink check and Google's own documentation.

## Why traffic stopped

| Dates | Impressions per day | What happened |
|---|---|---|
| 8 to 14 Dec | 169 to 317 | Many guides at positions 4 to 12 |
| 15 Dec | 56 | Drop on every page and language |
| 16 to 23 Dec | 0 to 2 | Pages still indexed, but almost never shown |

- **It is not a crawl or indexing problem.** All 9 main-domain URLs inspected are "Submitted and indexed", and Google crawled the homepage again on 21 December.
- **The most likely cause is an automatic quality or spam demotion.** Google ran a spam update on 8 and 9 December and a core update that ended around 18 December. Google does not confirm this for a single site, so this is a conclusion, not a proven fact.
- **What the site had in common with Google's spam policies:**
  - The guides share 65 to 72 % of their text with each other (doorway and scaled content policies).
  - 160 pages pushed visitors to one commercial site.
  - The terms, refund and privacy pages still described an IPTV subscription.
  - The domain is new. Its 9 known backlinks all come from low-quality sites.

Google says recovery comes when its systems see, **over a period of months**, that a site follows the policies. No fix brings traffic back overnight.

## Phase 0: bugs fixed on 23 December (live)

| Bug | Fix |
|---|---|
| Terms said "we give you access to live TV channels", with plans and logins, in 5 languages | Terms and privacy rewritten for a free tools site |
| Refund page indexed as if plans were still sold | Kept for past customers, `noindex`, out of the sitemap |
| Dead "See plans" button on the legal and 404 pages | Now "Free tools" |
| Footer on tools and guides said "iptvplayermax is a media player" with no channels | Replaced with a true sentence about this site |
| Commercial link not declared to Google | `rel="sponsored nofollow"` on every CTA |
| Tool pages shared 55 % of their text | 4 related tools per page instead of 14: now 14 % |
| Every page claimed it was updated on each build | Real dates, stored in `lastmod.json` |
| No favicon on tool and guide pages, no share image | Added both |
| 13 titles and 37 descriptions too long | All titles fixed; 14 descriptions are still 2 to 21 characters over |
| Heading level skipped on 3 tools | Fixed in all 5 languages |

## Phase 1: this week

- [x] Deploy the fixes (23 December).
- [x] Redirect www to the main domain with a 301 (Cloudflare Redirect Rule).
- [x] Product errors: Google already marks them all as passed, 0 items left.
- [x] Manual actions and security issues: none.
- [x] Request indexing for `/`, `/terms`, `/guides` and `/tools/m3u-playlist-checker`.
- [ ] Request indexing for `/guides/buffering/lg-tv` and `/guides/mac-address/hisense-tv` (once the rewrite is live, from 24 December).
- [x] Bing Webmaster Tools: site imported and sitemap submitted (23 December, processing).
- [x] CTA decision: it stays on the guides (owner decision, 23 December). See "The main risk".

## Phase 2: weeks 1 to 4, make the guides worth ranking

This is the step that matters most. Stop adding pages until it is done.

Rewrite in this order, English first, then the other languages:

| Guide | Impressions | Position |
|---|---|---|
| `/guides/buffering/lg-tv` (rewritten 23 December, photo missing) | 152 | 10.3 |
| `/guides/mac-address/hisense-tv` (rewritten 23 December, photo missing) | 116 | 7.1 |
| `/de/guides/mac-address/fire-tv-stick` | 80 | 9.9 |
| `/guides/buffering/apple-tv` | 64 | 11.5 |
| `/de/guides/mac-address/samsung-tv` | 53 | 11.1 |
| `/es/guides/mac-address/android-tv` | 45 | 7.6 |

Each guide needs:
- Steps per system version, checked on the maker's support page, with a link to it.
- One real photo or screenshot of the menu. Most results for the Hisense search are videos and forum answers, so a clear page with pictures can win.
- A section "If the address does not appear" or "If it still buffers", specific to that device.
- A link to the tool instead of the whole tool copied into the page.
- Target: under 30 % shared text between two guides.

If a guide cannot get unique content, merge it or set it to `noindex`.

## Phase 3: weeks 4 to 8, trust and better tools

1. **About page**: who runs the site, how the guides are checked, a real name or team. I need this information from you.
2. **M3U checker**: add an optional "test if each stream answers" step. The top results for "m3u playlist checker" test the streams; ours only checks the file. Browsers block many of these requests, so it needs a feasibility test first.
3. **Mbps converter**: add a table of common values (50, 100, 200, 300, 500, 1000 Mbps) on the existing page. Spanish searches such as "600 mbps to mb" already showed it at positions 4 to 7. Do not create one page per value.
4. **Sources**: link the figures on each tool to their origin (Netflix and YouTube speed pages, SMPTE, THX).

## Phase 4: months 2 and 3, earn real links

- Submit the M3U editor and ping test to AlternativeTo and Product Hunt.
- Answer device questions on Reddit and maker forums, and link only when the guide really helps.
- One short video per top guide.
- Do not buy links. The 9 spam links need no action, because Google generally ignores links like these.

## The main risk

The CTA under 160 pages leads to iptvplayermax.com, which sells IPTV subscriptions. `nofollow` declares the link, but it does not change what a reviewer or a rights holder sees. Google can also demote a site that receives many valid copyright removal requests.

- **Safest:** remove the CTA from the guides, keep it on the tools, and point it to an offer whose broadcast rights you can prove.
- **Minimum:** remove it from the 85 guide pages.
- **As it is now:** recovery is less likely, whatever else is fixed.

## What to watch, every Monday

| Signal | Today | Good sign |
|---|---|---|
| Impressions per day | 0 to 2 | Above 20 for a full week |
| Pages with impressions | almost none | 30 or more |
| Shared text between guides | 65 to 72 % | Under 30 % |
| Links from real sites | 0 | 5 or more |

- **End of January:** if impressions are still at zero with phase 2 done, remove the CTA everywhere.
- **End of March:** if nothing has moved, consider restarting the tools on a new domain without "iptv" in the name and with no link to a subscription site.

## Not worth your time

`ai.txt`, `/ai/*.json` files, keyword density scores, more languages, more template pages, and FAQ markup for rich results.

## Sources

- [Google ranking update history](https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history)
- [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google spam updates and recovery](https://developers.google.com/search/docs/appearance/spam-updates)
- [Sitemap lastmod rules](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Qualifying outbound links](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)
