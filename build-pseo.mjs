// Programmatic SEO: one guide per device, built on top of the tool pages.
// Run after build-tools.mjs, before build-i18n.mjs. Every English sentence here must also be in i18n/strings.txt.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { RICH } from "./guides-rich.mjs";

const DOMAIN = readFileSync("build-tools.mjs", "utf8").match(/const DOMAIN = "([^"]+)"/)[1];

// Picked from OpenSEO volumes (US/DE/FR, Nov 2026). Menu paths change with firmware: re-check before launch.
const MAC = {
  "samsung-tv": { name: "Samsung TV", path: "Settings › Support › About This TV",
    alt: "On 2022 and newer models the menu starts with Settings › All Settings. On older models, Support › Contact Samsung also lists it.",
    note: "Samsung shows a Wireless MAC and a Wired MAC. Copy the one that matches how the TV connects." },
  "lg-tv": { name: "LG TV", path: "Settings › All Settings › Support › TV Information",
    alt: "On older webOS versions: Settings › All Settings › General › About This TV.",
    note: "LG lists the wired and the wireless MAC separately. If the TV uses a cable, copy the wired one." },
  "fire-tv-stick": { name: "Fire TV Stick", path: "Settings › My Fire TV › About › Network",
    alt: "On older software the menu is called Device or System instead of My Fire TV.",
    note: "A Fire TV Stick only shows the Wi-Fi MAC unless an Ethernet adapter is plugged in. Plug it in first if you plan to use a cable." },
  "android-tv": { name: "Android TV / Google TV", path: "Google TV: Settings › System › About › Status",
    alt: "Android TV: Settings › Device Preferences › About › Status. Some boxes show it under Network instead.",
    note: "Cheap Android boxes sometimes change the MAC after a factory reset. Check it again after any reset." },
  "apple-tv": { name: "Apple TV", path: "Settings › General › About",
    alt: "Look for Wi-Fi Address or Ethernet Address in the list.",
    note: "Apple TV does not use the word MAC here. The Wi-Fi Address and the Ethernet Address are the MAC addresses." },
  "roku": { name: "Roku", path: "Settings › Network › About",
    alt: "Models with an Ethernet port list both a wireless and a wired MAC address on that screen.",
    note: "Roku Streaming Sticks are Wi-Fi only, so you will only see the wireless MAC." },
  "xbox": { name: "Xbox", path: "Settings › General › Network settings › Advanced settings",
    alt: "The wired and wireless MAC are both listed on that screen, on Xbox Series X, Series S and Xbox One.",
    note: "Leave Alternate MAC address alone unless your internet provider asked you to set one." },
  "ps5": { name: "PS5", path: "Settings › System › System Software › Console Information",
    alt: "You can also open Settings › Network › Connection Status › View Connection Status.",
    note: "The PS5 shows one MAC for LAN and one for Wi-Fi. Copy the one for the connection you use." },
  "tcl-tv": { name: "TCL TV", path: "Google TV models: Settings › System › About › Status",
    alt: "Roku TV models: Settings › Network › About. Android TV models: Settings › Device Preferences › About › Status.",
    note: "TCL sells TVs with three different systems. The logo on the start screen tells you which menu to follow." },
  "hisense-tv": { name: "Hisense TV" },   // article in guides-rich.mjs
  "mag-box": { name: "MAG Box", path: "The sticker under the box, next to the serial number",
    alt: "On screen, open Settings and look for System info or Device info.",
    note: "MAG addresses usually start with 00:1A:79. That is the address your portal is linked to." }
};

const BUF = {
  "fire-tv-stick": { name: "Fire TV Stick", fixes: [
    "<b>Clear the app cache.</b> Settings › Applications › Manage Installed Applications, pick your player, then Clear cache.",
    "<b>Restart it properly.</b> Hold Select and Play/Pause together for 5 seconds. Sleep mode does not clear the memory.",
    "<b>Free up storage.</b> A Firestick slows down when its storage is nearly full. Uninstall the apps you never open."],
    note: "Fire TV Sticks have no Ethernet port. Amazon sells an Ethernet adapter that plugs into the power cable, and it is the biggest single fix for live sport." },
  "apple-tv": { name: "Apple TV", fixes: [
    "<b>Turn on Match Content.</b> Settings › Video and Audio › Match Content › Match Frame Rate. It removes the judder that looks like buffering on 50 fps sport.",
    "<b>Restart the box.</b> Settings › System › Restart.",
    "<b>Use the Ethernet port.</b> Most Apple TV 4K models have one. The 2022 Wi-Fi only 64 GB model does not."],
    note: "If only one app buffers while the others play fine, the problem is the source, not your Apple TV." },
  "roku": { name: "Roku", fixes: [
    "<b>Restart from the menu.</b> Settings › System › Power › System restart.",
    "<b>Clear the cache.</b> On the Home screen press Home 5 times, Up once, Rewind twice and Fast Forward twice. The Roku restarts after a few seconds.",
    "<b>Check the signal.</b> Settings › Network › Check connection shows the signal strength. Poor or Fair means the router is too far."],
    note: "Roku Streaming Sticks are Wi-Fi only. Roku Ultra and Roku TVs have an Ethernet port, and using it fixes most buffering." },
  "samsung-tv": { name: "Samsung TV", fixes: [
    "<b>Cold restart the TV.</b> Hold the power button on the remote until the Samsung logo appears. Turning it off normally only puts it on standby.",
    "<b>Clear the app cache.</b> On 2020 and newer models: Settings › Support › Device Care › Manage Storage, select the app, then Clear cache.",
    "<b>Try the cable.</b> Many Samsung TVs have a 100 Mbps Ethernet port. That is enough for 4K and steadier than Wi-Fi."],
    note: "On a TV older than 6 or 7 years, the app itself can be too heavy. A cheap streaming stick often solves it." },
  "lg-tv": { name: "LG TV" },   // article in guides-rich.mjs
  "android-tv-box": { name: "Android TV Box", fixes: [
    "<b>Clear the app cache.</b> Settings › Apps › your player › Clear cache. Do not press Clear data, it removes your playlist.",
    "<b>Watch the heat.</b> Cheap boxes slow down when they get hot. Keep yours out of closed cabinets and off the top of the router.",
    "<b>Raise the player buffer.</b> Most player apps have a buffer size setting. Set it to large for live sport."],
    note: "With less than 2 GB of RAM, a box can stutter on 4K whatever you do. Switch to Full HD on that box." }
};

const tpl = slug => readFileSync(`public/tools/${slug}.html`, "utf8");
const ldTags = objs => objs.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
const faqLd = faq => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const crumbsLd = (title, path) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
  { "@type": "ListItem", position: 1, name: "Device guides", item: DOMAIN + "/guides" },
  { "@type": "ListItem", position: 2, name: title, item: DOMAIN + path }] });

// Reuse a tool page: swap the head metadata and the main content, keep header, footer, CSS and JS.
function page(base, title, desc, path, ld, body) {
  const main = base.match(/<main class="band"><div class="in">[\s\S]*<\/div><\/main>/)[0];
  const tool = (main.match(/<section class="tool"[\s\S]*?<\/section>/) || [""])[0].replace(/<h1 (id="t\d")>([\s\S]*?)<\/h1>/, "<h2 $1>$2</h2>");
  return base
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title} | iptvplayplus</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${DOMAIN}${path}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<script type="application\/ld\+json">[\s\S]*?<\/script>\n?)+/, ldTags(ld) + "\n")
    .replace(main, `<main class="band"><div class="in">\n${body(tool)}\n</div></main>`);
}
const links = (dir, set, cur) => `<ul class="links">${Object.entries(set).filter(([s]) => s !== cur)
  .map(([s, d]) => `<li><a href="/guides/${dir}/${s}">${d.name}</a></li>`).join("")}</ul>`;
const crumbs = name => `<nav class="page-top crumbs" aria-label="Breadcrumb"><a href="/guides">Device guides</a> › ${name}</nav>`;

// Full article instead of the short template: links to the tool instead of embedding it, keeps the call to action.
function richPage(base, title, dir, set, slug) {
  const r = RICH[`${dir}/${slug}`], path = `/guides/${dir}/${slug}`;
  writeFileSync(`public${path}.html`, page(base, title, r.desc, path, [faqLd(r.faq), crumbsLd(title, path)], () => `${crumbs(set[slug].name)}
<article class="guide">
<h1>${title}</h1>
${r.html}
<h2>Where these steps come from</h2>
<ul>
${r.sources.map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join("\n")}
</ul>
</article>
<!--offers-->
<section class="about" aria-label="Questions">
${r.faq.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join("\n")}
</section>
<section class="more" aria-labelledby="rel-h"><h2 id="rel-h">Same guide for other devices</h2>
${links(dir, set, slug)}</section>`).replace('<script src="/tools/tools.js"></script>\n', ""));
}

mkdirSync("public/guides/mac-address", { recursive: true });
mkdirSync("public/guides/buffering", { recursive: true });

const macBase = tpl("mac-address-formatter");
for (const [slug, d] of Object.entries(MAC)) {
  const title = `How to Find the MAC Address on ${d.name}`, path = `/guides/mac-address/${slug}`;
  if (RICH[`mac-address/${slug}`]) { richPage(macBase, title, "mac-address", MAC, slug); continue; }
  const desc = `Find the MAC address on ${d.name} in 30 seconds: the exact menu path for each model, plus a free checker that formats it for your player app.`;
  const faq = [[`Where is the MAC address on ${d.name}?`, `${d.path}. ${d.alt}`],
    ["Is the MAC address the same as the IP address?", "No. The MAC is tied to the network chip and does not change. The IP address comes from your router and can change."]];
  writeFileSync(`public/guides/mac-address/${slug}.html`, page(macBase, title, desc, path, [faqLd(faq), crumbsLd(title, path)], tool => `${crumbs(d.name)}
<article class="guide">
<h1>${title}</h1>
<h2>Menu path</h2>
<p class="path">${d.path}</p>
<h2>Other models</h2>
<p>${d.alt}</p>
<h2>Good to know</h2>
<p>${d.note}</p>
<ol>
<li>Copy the address exactly as shown, then paste it into the checker below.</li>
<li>Your player app may show its own MAC. If it does, use that one.</li>
</ol>
</article>
${tool}
<section class="about" aria-label="Questions">
${faq.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join("\n")}
</section>
<section class="more" aria-labelledby="rel-h"><h2 id="rel-h">Same guide for other devices</h2>
${links("mac-address", MAC, slug)}
<p><a href="/tools/mac-address-formatter">Open the full MAC address formatter</a></p></section>`));
}

const bufBase = tpl("iptv-buffering-fix");
const STILL = "Then the source is probably overloaded at that moment. Try another stream or a lower quality. If everything buffers at once, call your internet provider.";
for (const [slug, d] of Object.entries(BUF)) {
  const title = `${d.name} Keeps Buffering? Fix It Step by Step`, path = `/guides/buffering/${slug}`;
  if (RICH[`buffering/${slug}`]) { richPage(bufBase, title, "buffering", BUF, slug); continue; }
  const desc = `Live TV buffering fixes for ${d.name}: the device settings to change, then a free 1-minute diagnostic.`;
  const faq = [[`Still buffering after these fixes on ${d.name}?`, STILL]];
  writeFileSync(`public/guides/buffering/${slug}.html`, page(bufBase, title, desc, path, [faqLd(faq), crumbsLd(title, path)], tool => `${crumbs(d.name)}
<article class="guide">
<h1>${title}</h1>
<h2>Fixes for this device</h2>
<ol>
${d.fixes.map(f => `<li>${f}</li>`).join("\n")}
</ol>
<h2>Good to know</h2>
<p>${d.note}</p>
<h2>Then check your connection</h2>
<p>Most buffering comes from the connection, not the device. Run the diagnostic below at the moment it buffers, from the same device.</p>
</article>
${tool}
<section class="about" aria-label="Questions">
${faq.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join("\n")}
</section>
<section class="more" aria-labelledby="rel-h"><h2 id="rel-h">Same guide for other devices</h2>
${links("buffering", BUF, slug)}
<p><a href="/tools/iptv-buffering-fix">Open the full buffering diagnostic</a></p></section>`));
}

// hub
const hubT = "Device Guides: MAC Address and Buffering Fixes";
const hubD = "Step-by-step guides for Samsung, LG, Fire TV, Android TV, Apple TV, Roku and more: find the MAC address and stop buffering.";
const guideList = [...Object.entries(MAC).map(([s, d]) => [`How to Find the MAC Address on ${d.name}`, `/guides/mac-address/${s}`]),
  ...Object.entries(BUF).map(([s, d]) => [`${d.name} Keeps Buffering? Fix It Step by Step`, `/guides/buffering/${s}`])];
const hubLd = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: hubT, url: DOMAIN + "/guides",
  mainEntity: { "@type": "ItemList", itemListElement: guideList.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, url: DOMAIN + p })) } }];
writeFileSync("public/guides.html", page(macBase, hubT, hubD, "/guides", hubLd, () => `<article class="guide">
<h1>${hubT}</h1>
<p>Short, device-by-device guides for two common problems: finding the MAC address an IPTV app asks for, and stopping a stream that keeps buffering. Each guide gives the exact menu path, then what to check if it does not work.</p>
<h2>Find the MAC address</h2>
<p>Most IPTV apps link your account to the MAC address of your TV or box. Pick your device to see where it is shown and which address to use, Wi-Fi or Ethernet.</p>
${links("mac-address", MAC)}
<h2>Fix buffering</h2>
<p>Buffering usually comes from slow or unstable Wi-Fi, busy peak hours or a device that is too weak. Each guide lists the settings to change on that device, starting with the one that fixes the most cases.</p>
${links("buffering", BUF)}
</article>`).replace('<script src="/tools/tools.js"></script>\n', ""));

// link the guides from the two tool pages and the tools hub
const block = (dir, set) => `<section class="more" aria-labelledby="dg-h"><h2 id="dg-h">Device guides</h2>\n${links(dir, set)}</section>\n`;
for (const [slug, dir, set] of [["mac-address-formatter", "mac-address", MAC], ["iptv-buffering-fix", "buffering", BUF]]) {
  const f = `public/tools/${slug}.html`;
  writeFileSync(f, readFileSync(f, "utf8").replace('<section class="more"', block(dir, set) + '<section class="more"'));
}
writeFileSync("public/tools.html", readFileSync("public/tools.html", "utf8").replace("</nav>\n</div></main>", `</nav>\n<p class="hub-guides"><a href="/guides">Device guides</a></p>\n</div></main>`));

writeFileSync("public/tools/tools.css", readFileSync("public/tools/tools.css", "utf8") + `
.guide{max-width:760px;display:grid;gap:12px;margin-block:8px 32px}
.guide h2{font-size:1.15rem;margin-top:8px} .guide ol,.guide ul:not(.links){padding-inline-start:22px;display:grid;gap:8px} .guide th,.guide td{text-align:start} .offers+style+.about{margin-top:32px}
.path{font-weight:600;padding:12px 14px;border:1px solid var(--line);border-radius:10px}
.links{display:flex;flex-wrap:wrap;gap:8px 18px;list-style:none;padding:0;margin:0 0 12px}
.hub-guides{margin-block:24px 40px}`);

// homepage: the same two device lists as the guides hub
{
  const f = "public/index.html";
  writeFileSync(f, readFileSync(f, "utf8").replace(/<!--guides-->[\s\S]*?<!--\/guides-->/,
    `<!--guides--><div class="home-guides"><div><h3>Find the MAC address</h3>${links("mac-address", MAC)}</div><div><h3>Fix buffering</h3>${links("buffering", BUF)}</div></div><!--/guides-->`));
}

const n = Object.keys(MAC).length + Object.keys(BUF).length;
console.assert(n === 17, "guide count");
console.log(`built ${n} guides + hub`);
