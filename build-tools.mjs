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
          ["Do I need a new device if I have a smart TV?", "Often not. Start with the app on your TV and only buy hardware if you see buffering or the app is not available."]] },
  "ping": { slug: "ping-test", init: "",
    title: "Ping Test: Check Latency, Jitter and Packet Loss",
    desc: "Free online ping and jitter test. Measure latency, jitter and failed requests in your browser and see if your connection is ready for live TV and gaming.",
    faq: [["What is a good ping for streaming and gaming?", "Under 60 ms with jitter under 15 ms is great. Live TV copes with more, but fast online games feel late above about 100 ms."],
          ["What is jitter?", "Jitter is how much the delay changes from one request to the next. High jitter causes stutter and buffering even when the average ping looks fine."],
          ["Is this a real packet loss test?", "It counts requests that fail or take more than 2 seconds. That tracks packet loss well for everyday use, but a true packet loss test needs a special server."]] },
  "screen": { slug: "screen-test", init: "runScr();",
    title: "Screen Test: Dead Pixels, Refresh Rate and HDR",
    desc: "Free full-screen test for TVs and monitors: find dead or stuck pixels, show test patterns, and check your resolution, refresh rate and HDR support.",
    faq: [["How do I check a TV for dead pixels?", "Open this page in the TV browser, start the full-screen test and look closely at each colour. A dot that never changes is a dead or stuck pixel."],
          ["Why does the refresh rate show 60 Hz on a 120 Hz screen?", "Browsers often run at 60 Hz unless the screen is set to a higher rate in the system settings, and battery saving can lower it too."],
          ["Can a stuck pixel be fixed?", "Sometimes. Leaving fast changing colours on screen for a while can wake a stuck pixel. A dead pixel that stays black usually cannot be fixed."]] },
  "aspect": { slug: "aspect-ratio-calculator", init: "runAr();",
    title: "Aspect Ratio Calculator: Simplify and Resize",
    desc: "Free aspect ratio calculator. Turn any width and height into a ratio like 16:9 and find the new height for any width without stretching the picture.",
    faq: [["What aspect ratio is 1920 × 1080?", "16:9, the standard for HD, Full HD and 4K TVs. 3840 × 2160 and 1280 × 720 are 16:9 too."],
          ["Is 21:9 really 21:9?", "Not exactly. Most ultrawide screens are 2560 × 1080 (64:27) or 3440 × 1440 (43:18). Both are sold as 21:9."]] },
  "mbps": { slug: "mbps-to-mbs-converter", init: "runMb();",
    title: "Mbps to MB/s Converter and Download Time Calculator",
    desc: "Convert Mbps to MB/s, Gbps and kbps, and find out how long a file takes to download at your internet speed. Free and instant.",
    faq: [["Why is my download slower than my internet plan?", "Plans are sold in megabits per second and downloads show megabytes per second. Divide by 8: a 100 Mbps plan downloads at about 12.5 MB/s at best."],
          ["How long does a 4 GB file take at 100 Mbps?", "About 5 minutes 20 seconds in theory, a little more in real life."]] },
  "tv": { slug: "tv-size-calculator", init: "runTv();",
    title: "TV Size Calculator: Viewing Distance and Wall Height",
    desc: "Find the best TV size for your room, the ideal viewing distance for your screen and how high to mount it on the wall. Free, in cm or inches.",
    faq: [["What size TV for a 2.5 m (8 ft) viewing distance?", "About 60 to 80 inches. 60 inches follows the SMPTE 30° guideline and 80 inches the more immersive THX 40° guideline."],
          ["How high should I mount my TV?", "Put the centre of the screen at your eye height when seated, often around 100 to 110 cm (40 to 43 in) from the floor."]] },
  "resolution": { slug: "what-is-my-screen-resolution", init: "runRes();",
    title: "What Is My Screen Resolution? Instant Check",
    desc: "See your screen resolution, browser window size, pixel ratio and colour depth instantly. Works on TVs, phones, tablets and computers.",
    faq: [["Why does my 4K screen show a lower resolution?", "Your system scales the picture to keep text readable. The browser reports CSS pixels; multiply by the pixel ratio to get the real panel resolution, which is shown at the top."],
          ["What is the difference between 1080p and 4K?", "1080p is 1920 × 1080 pixels and 4K UHD is 3840 × 2160, four times as many pixels."]] },
  "bitrate": { slug: "4k-vs-1080p-bitrate-calculator", init: "runBr();",
    title: "4K vs 1080p: Bitrate and Data Calculator",
    desc: "Compare 4K and 1080p streaming: typical bitrate, GB per hour, data for a film or match, and the internet speed you need. Free calculator.",
    faq: [["Is 4K worth it over 1080p?", "On a large TV watched from a normal distance, yes, the picture is visibly sharper. On a small screen or from far away the difference is hard to see, while 4K uses about 2.5 times more data."],
          ["How much data does a 90-minute match use in 4K?", "About 13.5 GB at 20 Mbps. Sport at 60 frames per second can use about 1.5 times more."]] },
  "m3u-editor": { slug: "m3u-editor", init: "",
    title: "M3U Editor: Rename, Regroup and Clean a Playlist Online",
    desc: "Free online M3U playlist editor. Rename channels, change groups, remove duplicates, sort A to Z and download the new M3U file. Nothing is uploaded.",
    faq: [["Is my playlist uploaded anywhere?", "No. The file is read and edited by your browser and never leaves your device."],
          ["Does the editor keep the TV guide (EPG) links?", "Yes. The header line and every channel attribute, such as tvg-id and logos, are kept. Only the name and group you change are rewritten."]] },
  "avsync": { slug: "audio-video-sync-test", init: "",
    title: "Audio Delay Test: Check Lip Sync on Your TV",
    desc: "Free audio and video sync test. Find how many milliseconds your sound is ahead of or behind the picture and what audio delay to set on your TV or soundbar.",
    faq: [["Why is the sound out of sync on my TV?", "The TV needs time to process the picture, and soundbars or receivers add their own delay. When the two delays differ, voices no longer match lips."],
          ["Where is the audio delay setting?", "Usually called AV sync, lip sync or audio delay, in the sound settings of the TV, soundbar or receiver. Many TVs also offer automatic lip sync over HDMI eARC."]] }
};
const IDS = Object.keys(PAGES);
// 4 related tools per page, by topic; the hub and homepage list all of them
const RELATED = {
  "buffering": ["ping", "bandwidth", "mbps", "device"], "bandwidth": ["mbps", "bitrate", "ping", "buffering"],
  "m3u": ["m3u-editor", "mac", "buffering", "bandwidth"], "mac": ["m3u", "m3u-editor", "device", "buffering"],
  "match-times": ["buffering", "bandwidth", "tv", "device"], "device": ["tv", "bandwidth", "screen", "mac"],
  "ping": ["mbps", "bandwidth", "buffering", "avsync"], "screen": ["resolution", "avsync", "aspect", "tv"],
  "aspect": ["resolution", "tv", "screen", "bitrate"], "mbps": ["bandwidth", "ping", "bitrate", "buffering"],
  "tv": ["aspect", "resolution", "screen", "device"], "resolution": ["aspect", "screen", "tv", "bitrate"],
  "bitrate": ["bandwidth", "mbps", "resolution", "tv"], "m3u-editor": ["m3u", "mac", "buffering", "device"],
  "avsync": ["screen", "ping", "tv", "device"]
};
console.assert(IDS.every(id => RELATED[id]?.length === 4 && RELATED[id].every(r => r !== id && PAGES[r])), "related tools");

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
  .map(m => [m[1], `<section class="tool" id="${m[1]}"${m[2]}>${m[3].replace(/\s*$/, "\n    <!--offers-->\n  ").replace(/<span class="eyebrow">Tool \d+<\/span><h2 (id="t\d+")>([\s\S]*?)<\/h2>/, '<span class="eyebrow">Free tool</span><h1 $1>$2</h1>')}</section>`]));

// ---- JS: shared helpers + one guarded block per tool, routing dropped
const js = between(src, "<script>", "</script>");
const parts = js.split(/(?=\/\* ---------- (?:\d+\.|routing))/);
const shared = parts[0];
const toolJs = Object.fromEntries(IDS.map((id, i) => [id, parts[i + 1]]));
console.assert(parts.length === IDS.length + 2 && parts[IDS.length + 1].includes("routing"), "script split");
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
<nav class="grid" aria-label="Other tools">${RELATED[id].map(x => cardLink(x)).join("")}</nav>
<p><a href="/tools">Open the free tools</a></p></section>
` + tail);
}

// hub; old /tools#hash links are sent to the matching page
const hero = src.match(/<section class="hero">[\s\S]*?<\/section>/)[0];
const redirect = `<script>{const m=${JSON.stringify(Object.fromEntries(IDS.map(id => [id, PAGES[id].slug])))}[location.hash.slice(1)];if(m)location.replace("/tools/"+m);}</script>`;
const hubLd = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Free Streaming Tools", url: DOMAIN + "/tools",
  mainEntity: { "@type": "ItemList", itemListElement: IDS.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: PAGES[id].title, url: `${DOMAIN}/tools/${PAGES[id].slug}` })) } }];
writeFileSync("public/tools.html", head("Free Streaming Tools", "Fifteen free tools to fix buffering, size your connection, check an M3U playlist, format a MAC address, convert match times and pick a device.", "/tools", hubLd)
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
    { "@context": "https://schema.org", "@type": "Organization", name: "iptvplayplus", url: DOMAIN + "/",
      contactPoint: { "@type": "ContactPoint", telephone: "+212-714-910-780", contactType: "customer support", availableLanguage: ["English", "French", "Arabic", "Spanish", "German"] } },
    { "@context": "https://schema.org", "@type": "WebSite", name: "iptvplayplus", url: DOMAIN + "/" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
  ];
  // homepage grid lists every tool, using the hub's card text (already translated)
  s = s.replace(/<nav class="tgrid" aria-label="Free tools">[\s\S]*?<\/nav>/, `<nav class="tgrid" aria-label="Free tools">${IDS.map(id =>
    `<a class="tcard" href="/tools/${PAGES[id].slug}">${cards[id].replace(/<(\/?)h2>/g, "<$1h3>")}</a>`).join("")}</nav>`);
  s = s.replace(/<!--ld-->[\s\S]*?<!--\/ld-->\n/, "")
    .replace("</head>", `<!--ld-->\n${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}\n<!--/ld-->\n</head>`);
  writeFileSync(f, s);
}
