// Builds /public/tools.html (hub) and one SEO page per tool from tools-hub.html.
// Edit tools-hub.html or the PAGES table below, then run: node build-tools.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const DOMAIN = "https://iptvplayplus.com";   // REPLACE with your domain
const src = readFileSync("tools-hub.html", "utf8");
const between = (s, a, b) => s.split(a)[1].split(b)[0];

const PAGES = {
  "buffering": { slug: "iptv-buffering-fix", init: "runBuf();",
    title: "IPTV Buffering Fix: Free 1-Minute Diagnostic",
    desc: "Answer 6 quick questions and find out why your IPTV stream buffers: slow speed, Wi-Fi, peak hours, overloaded source or device. Free, no sign-up.",
    faq: [["Why does my stream buffer only during big matches?", "Because millions of people watch at the same moment, the source servers get overloaded. Your home connection is often fine. A larger player buffer helps."],
          ["Is Wi-Fi or Ethernet better for live TV?", "Ethernet. A cable gives a stable speed with no interference. If you must use Wi-Fi, connect to the 5 GHz network and keep the router close."]] },
  "bandwidth": { slug: "iptv-internet-speed-calculator", init: "renderScreens();",
    title: "IPTV Internet Speed Calculator: Mbps and Data per Month",
    desc: "Find the internet speed you need for SD, HD, Full HD and 4K streaming on several screens, and how many GB you use per month.",
    faq: [["How many Mbps do I need for 4K streaming?", "About 20 Mbps per 4K stream, so 30 Mbps with a safety margin. Two 4K screens at once need around 60 Mbps."],
          ["How much data does an hour of HD use?", "About 2.25 GB per hour at 5 Mbps. Full HD uses about 3.6 GB per hour and 4K about 9 GB."]] },
  "m3u": { slug: "m3u-playlist-checker", init: "",
    title: "M3U Playlist Checker: Find Broken Lines and Duplicates",
    desc: "Check an M3U or M3U8 playlist in your browser: channel count, groups, duplicates, invalid URLs and missing EPG ids. Nothing is uploaded.",
    faq: [["Is my playlist uploaded anywhere?", "No. The file is read by your browser and never leaves your device."],
          ["Why are my TV guide entries empty?", "Each channel needs a tvg-id that matches the EPG file, and the playlist needs an EPG link in its header. The checker shows both."]] },
  "mac": { slug: "mac-address-formatter", init: "runMac();",
    title: "MAC Address Formatter and Checker for Smart TVs",
    desc: "Format a MAC address with colons or dashes, check it is valid, and find the MAC on Samsung, LG, Fire TV, Android TV and MAG.",
    faq: [["Why does my player say the MAC is invalid?", "Usually a typo, a letter O instead of a zero, or a random address from a phone. Paste it here to check."],
          ["Which MAC should I use?", "The one shown inside your player app. It may differ from the device's network MAC."]] },
  "match-times": { slug: "football-match-time-converter", init: "runMt();",
    title: "Football Match Time Converter: Kick-off in Your Time Zone",
    desc: "Convert kick-off times for Botola, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1 and the Champions League into your local time.",
    faq: [["Does it handle daylight saving time?", "Yes. It uses your browser's time zone data, so summer and winter time changes are applied for the match date."],
          ["Where do I find the official kick-off time?", "On the league's or the club's official website, in the league's local time. Enter that time here."]] },
  "device": { slug: "best-streaming-device", init: "runDv();",
    title: "Best Streaming Device for Live TV: Free Picker",
    desc: "Smart TV app, streaming stick or Android TV box? Answer 3 questions and get the best setup for your TV, priorities and budget.",
    faq: [["Is a streaming stick good enough for live sport?", "Yes for most homes, especially with an Ethernet adapter. For daily 4K sport, a box with a wired port is more stable."],
          ["Do I need a new device if I have a smart TV?", "Often not. Start with the app on your TV and only buy hardware if you see buffering or the app is not available."]] }
};
const IDS = Object.keys(PAGES);

// ---- pieces from the source
const css = between(src, "<style>", "</style>") + `
.page-top{padding-block:28px 8px}
.crumbs{font-size:.86rem;color:var(--muted)} .crumbs a{color:var(--muted)}
.about{display:grid;gap:14px;margin-bottom:40px;max-width:760px}
.about h2{font-size:1rem} .card h2{font-size:1.1rem} .about p{color:var(--muted)}
.more{display:grid;gap:14px;margin-bottom:48px}
.tool{margin-top:16px}`;
const header = src.match(/<header[\s\S]*?<\/header>/)[0];
const footer = src.match(/<footer[\s\S]*?<\/footer>/)[0];
const fonts = src.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]+>/)[0];
const cards = Object.fromEntries([...src.matchAll(/<a class="card" href="#([\w-]+)">([\s\S]*?)<\/a>/g)].map(m => [m[1], m[2]]));
const sections = Object.fromEntries([...src.matchAll(/<section class="tool" id="([\w-]+)"([^>]*?) hidden>([\s\S]*?)<\/section>/g)]
  .map(m => [m[1], `<section class="tool" id="${m[1]}"${m[2]}>${(m[3].includes('class="cta"') ? m[3] : m[3].replace(/\s*$/, `\n    <div class="cta"><a class="btn btn-solid btn-sm" href="https://iptvplayermax.com/">Get the player</a></div>\n  `)).replace(/<span class="eyebrow">Tool \d<\/span><h2 (id="t\d")>([\s\S]*?)<\/h2>/, '<span class="eyebrow">Free tool</span><h1 $1>$2</h1>')}</section>`]));

// ---- JS: shared helpers + one guarded block per tool, routing dropped
const js = between(src, "<script>", "</script>");
const parts = js.split(/(?=\/\* ---------- (?:\d\.|routing))/);
const shared = parts[0];
const toolJs = Object.fromEntries(IDS.map((id, i) => [id, parts[i + 1]]));
console.assert(parts.length === 8 && parts[7].includes("routing"), "script split");
const bundle = shared + IDS.map(id => `if (document.getElementById("${id}")) {\n${toolJs[id]}\n${PAGES[id].init}\n}\n`).join("");

const cardLink = (id, cur) => `<a class="card" href="/tools/${PAGES[id].slug}"${cur ? ' aria-current="page"' : ""}>${cards[id]}</a>`;
const head = (title, desc, path, ld) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} | iptvplayplus</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${DOMAIN}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
${fonts}
<link rel="stylesheet" href="/tools/tools.css">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
</head>
<body>
${header}
<main class="band"><div class="in">`;
const tail = `</div></main>
${footer}
<script src="/tools/tools.js"></script>
</body>
</html>
`;

mkdirSync("public/tools", { recursive: true });
writeFileSync("public/tools/tools.css", css);
writeFileSync("public/tools/tools.js", bundle);

for (const id of IDS) {
  const p = PAGES[id], path = `/tools/${p.slug}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: p.title, url: DOMAIN + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Free tools", item: DOMAIN + "/tools" },
      { "@type": "ListItem", position: 2, name: p.title, item: DOMAIN + path }] }
  ];
  writeFileSync(`public/tools/${p.slug}.html`, head(p.title, p.desc, path, ld) + `
<nav class="page-top crumbs" aria-label="Breadcrumb"><a href="/tools">Free tools</a> › ${p.title.split(":")[0]}</nav>
${sections[id]}
<section class="about" aria-label="Questions">
${p.faq.map(([q, a]) => `<div><h2>${q}</h2><p>${a}</p></div>`).join("\n")}
</section>
<section class="more" aria-labelledby="more-h"><h2 id="more-h">More free tools</h2>
<nav class="grid" aria-label="Other tools">${IDS.filter(x => x !== id).map(x => cardLink(x)).join("")}</nav></section>
` + tail);
}

// hub; old /tools#hash links are sent to the matching page
const hero = src.match(/<section class="hero">[\s\S]*?<\/section>/)[0];
const redirect = `<script>{const m=${JSON.stringify(Object.fromEntries(IDS.map(id => [id, PAGES[id].slug])))}[location.hash.slice(1)];if(m)location.replace("/tools/"+m);}</script>`;
writeFileSync("public/tools.html", head("Free Streaming Tools", "Six free tools to fix buffering, size your internet connection, check an M3U playlist, format a MAC address, convert match times and pick a streaming device.", "/tools", [])
  .replace("</head>", redirect + "\n</head>") + `
${hero}
<nav class="grid" aria-label="Tools">${IDS.map(id => cardLink(id)).join("")}</nav>
` + tail.replace('<script src="/tools/tools.js"></script>\n', ""));

// sitemap
const urls = ["/", "/terms", "/refund", "/privacy", "/tools", ...IDS.map(id => `/tools/${PAGES[id].slug}`)];
writeFileSync("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${DOMAIN}${u}</loc></url>`).join("\n")}
</urlset>
`);
console.log("built", IDS.length, "tool pages + hub + sitemap");

// ---- homepage JSON-LD, regenerated from the FAQ in public/index.html so they never drift
{
  const f = "public/index.html"; let s = readFileSync(f, "utf8");
  const faq = eval(s.match(/faq: (\[[\s\S]*?\n  \])/)[1]);
  const ld = [
    { "@context": "https://schema.org", "@type": "Organization", name: "iptvplayplus", legalName: "iptvplayermax", url: DOMAIN + "/",
      contactPoint: { "@type": "ContactPoint", telephone: "+1-701-885-0996", contactType: "customer support", availableLanguage: ["English", "French", "Arabic", "Spanish", "German"] } },
    { "@context": "https://schema.org", "@type": "WebSite", name: "iptvplayplus", url: DOMAIN + "/" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
  ];
  s = s.replace(/<!--ld-->[\s\S]*?<!--\/ld-->\n/, "")
    .replace("</head>", `<!--ld-->\n${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}\n<!--/ld-->\n</head>`);
  writeFileSync(f, s);
}
