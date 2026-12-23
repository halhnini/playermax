// Builds /fr, /ar, /es, /de copies of every English page in /public, using i18n/strings.txt.
// Run after build-tools.mjs:  node build-tools.mjs && node build-i18n.mjs
import { offersHtml } from "./offers.mjs";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, rmSync, existsSync } from "node:fs";
import { textHash } from "./texthash.mjs";
import { join, dirname } from "node:path";

const LANGS = ["fr", "ar", "es", "de"];                      // English stays at the root
const NAMES = { en: "English", fr: "Français", ar: "العربية", es: "Español", de: "Deutsch" };
const LOCALE = { fr: "fr-FR", ar: "ar-MA", es: "es-ES", de: "de-DE" };
const DOMAIN = readFileSync("build-tools.mjs", "utf8").match(/const DOMAIN = "([^"]+)"/)[1];
const PUB = "public";
const OG_LOCALE = { en: "en_US", fr: "fr_FR", ar: "ar_MA", es: "es_ES", de: "de_DE" };
const UPDATED = { en: "Updated", fr: "Mis à jour le", ar: "آخر تحديث:", es: "Actualizado el", de: "Aktualisiert am" };
// A page's date only moves when its main text changes (Google ignores lastmod dates that are not accurate).
const LASTMOD = existsSync("lastmod.json") ? JSON.parse(readFileSync("lastmod.json", "utf8")) : {}, SEEN = {};
const TODAY = new Date().toISOString().slice(0, 10);

// ---- load and check translations
const rows = ["strings.txt", "strings-pseo.txt", "strings-tools2.txt", "strings-tools3.txt"].map(f => readFileSync(`i18n/${f}`, "utf8")).join("\n\n").replace(/\r/g, "").split(/\n\s*\n/)
  .map(b => b.split("\n").filter(l => l.length)).filter(b => b.length && !b[0].startsWith("=="));
const count = (s, c) => s.split(c).length - 1;
for (const r of rows) {
  if (r.length !== 5) throw new Error(`Block needs 5 lines (en fr ar es de): ${r[0]}`);
  r.slice(1).forEach((t, i) => {
    const bad = [];
    for (const c of ['"', "'", "`"]) if (!count(r[0], c) && count(t, c)) bad.push(`adds ${c}`);
    if (count(t, "<") !== count(r[0], "<")) bad.push("tag count differs");
    for (const ph of r[0].match(/\$\{[^}?]+\}/g) || []) if (!t.includes(ph)) bad.push(`lost ${ph}`);   // ternaries may be rewritten per language
    if (bad.length) throw new Error(`[${LANGS[i]}] ${bad.join(", ")}: ${r[0]}`);
  });
}
rows.sort((a, b) => b[0].length - a[0].length);   // longest first, so phrases win over words inside them
const hits = new Map(rows.map(r => [r[0], 0]));

// ---- English source files (skip language folders and server files)
const SKIP = new Set([...LANGS, "_headers", "robots.txt", "sitemap.xml"]);
const walk = d => readdirSync(d).flatMap(f => {
  const p = join(d, f), rel = p.slice(PUB.length + 1).replace(/\\/g, "/");
  if (d === PUB && SKIP.has(f)) return [];
  return statSync(p).isDirectory() ? walk(p) : /\.(html|js|css)$/.test(f) ? [rel] : [];
});
const files = walk(PUB);
const urlPath = rel => rel === "index.html" ? "/" : "/" + rel.replace(/\.html$/, "").replace(/\/index$/, "");
const langUrl = (l, p) => l === "en" ? p : `/${l}${p === "/" ? "" : p}`;   // Cloudflare serves /fr, and redirects /fr/ to it

const strip = s => s.replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->\n?/g, "");
function inject(html, lang, rel) {
  const p = urlPath(rel), indexable = !html.includes('name="robots" content="noindex"');
  const h = textHash(html), key = langUrl(lang, p), date = LASTMOD[key]?.h === h ? LASTMOD[key].d : TODAY;
  if (indexable) SEEN[key] = { h, d: date };
  // titles over 60 characters lose the brand suffix so Google shows the useful part
  const title = html.match(/<title>(.*?)<\/title>/)[1], shortTitle = title.length > 60 ? title.replace(/ \| iptvplayplus$/, "") : title;
  html = html.replace(`<title>${title}</title>`, `<title>${shortTitle}</title>`);
  const desc = (html.match(/name="description" content="(.*?)"/) || [])[1] || "", url = DOMAIN + langUrl(lang, p);
  const og = (html.includes('property="og:title"') ? "" : `\n<meta property="og:title" content="${shortTitle.replace(/ \| iptvplayplus$/, "")}">\n<meta property="og:description" content="${desc}">\n<meta property="og:type" content="website">`)
    + `\n<meta property="og:url" content="${url}">\n<meta property="og:site_name" content="iptvplayplus">\n<meta property="og:locale" content="${OG_LOCALE[lang]}">\n<meta name="twitter:card" content="summary_large_image">\n<meta property="og:image" content="${DOMAIN}/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">`;
  const webPage = { "@context": "https://schema.org", "@type": "WebPage", name: shortTitle, url, inLanguage: lang, dateModified: date,
    isPartOf: { "@type": "WebSite", name: "iptvplayplus", url: DOMAIN + "/" } };
  const meta = indexable ? `${og}\n<script type="application/ld+json">${JSON.stringify(webPage)}</script>` : "";
  const updated = indexable ? `<!--i18n--><p class="updated">${UPDATED[lang]} <time datetime="${date}">${new Intl.DateTimeFormat(lang === "en" ? "en-US" : LOCALE[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))}</time></p><!--/i18n-->` : "";
  const alt = indexable ? ["en", ...LANGS].map(l => `<link rel="alternate" hreflang="${l}" href="${DOMAIN}${langUrl(l, p)}">`).join("\n")
    + `\n<link rel="alternate" hreflang="x-default" href="${DOMAIN}${p}">`
    + (html.includes('rel="canonical"') ? "" : `\n<link rel="canonical" href="${DOMAIN}${langUrl(lang, p)}">`) : "";
  const arabic = lang === "ar" ? `\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap">
<style>body,h1,h2,h3,.logo,.big,.btn,input,select,textarea{font-family:"Cairo",system-ui,sans-serif!important}</style>` : "";
  const head = `<!--i18n-->\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/favicon.png" sizes="96x96" type="image/png">\n${alt}${meta}${arabic}\n<style>.updated{font-size:.86rem;opacity:.7;margin-block:24px}.langs{display:flex;flex-wrap:wrap;gap:6px 14px;max-width:1120px;width:100%;margin:14px auto 0;font-size:.86rem}.langs a{color:inherit;opacity:.75}.langs a[aria-current]{opacity:1;font-weight:600;text-decoration:none}</style>\n<!--/i18n-->\n`;
  const sw = `<!--i18n--><nav class="langs" aria-label="Language">${["en", ...LANGS].map(l =>
    `<a href="${langUrl(l, p)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ""}>${NAMES[l]}</a>`).join("")}</nav><!--/i18n-->`;
  return html.replace("<!--offers-->", `<!--offers--><!--i18n-->${offersHtml(lang)}<!--/i18n-->`).replace("</head>", head + "</head>").replace("</footer>", sw + "</footer>")
    .replace(html.includes("</div></main>") ? "</div></main>" : "</main>", m => updated + m);
}

function translate(src, lang, i) {
  let s = src;
  for (const r of rows) if (s.includes(r[0])) { s = s.split(r[0]).join(r[i + 1]); hits.set(r[0], hits.get(r[0]) + 1); }
  return s
    .replace(/Intl\.NumberFormat\("en-US"/g, `Intl.NumberFormat("${LOCALE[lang]}"`)
    .replace(/toLocaleString\("en-US"/g, `toLocaleString("${LOCALE[lang]}"`)
    .replace(/DateTimeFormat\("en-GB"/g, `DateTimeFormat("${LOCALE[lang]}"`)
    .replace(/^.*console\.assert\(.*\n/gm, "")                       // self-checks match English text only
    .replace(/(href|src)="\/(?!\/)/g, `$1="/${lang}/`)
    .split(`href="/${lang}/"`).join(`href="/${lang}"`)
    .split(`href="/${lang}/#`).join(`href="/${lang}#`)
    .replace(/location\.replace\("\//g, `location.replace("/${lang}/`)
    .split(DOMAIN + "/").join(`${DOMAIN}/${lang}/`)
    .replace('<html lang="en">', `<html lang="${lang}"${lang === "ar" ? ' dir="rtl"' : ""}>`);
}

for (const l of LANGS) rmSync(join(PUB, l), { recursive: true, force: true });
for (const rel of files) {
  const src = strip(readFileSync(join(PUB, rel), "utf8"));
  const html = rel.endsWith(".html");
  if (html) writeFileSync(join(PUB, rel), inject(src, "en", rel));
  LANGS.forEach((l, i) => {
    const out = join(PUB, l, rel);
    mkdirSync(dirname(out), { recursive: true });
    const t = translate(src, l, i);
    writeFileSync(out, html ? inject(t, l, rel) : t);
  });
}

// ---- sitemap with every language
const enUrls = files.filter(f => f.endsWith(".html") && SEEN[urlPath(f)]).map(urlPath);
writeFileSync(join(PUB, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${enUrls.flatMap(p => ["en", ...LANGS].map(l => `  <url><loc>${DOMAIN}${langUrl(l, p)}</loc><lastmod>${SEEN[langUrl(l, p)].d}</lastmod></url>`)).join("\n")}
</urlset>
`);

writeFileSync("lastmod.json", JSON.stringify(SEEN, null, 1) + "\n");

const unused = [...hits].filter(([, n]) => !n).map(([k]) => k);
console.log(`${files.length} files x ${LANGS.length} languages, ${rows.length} strings, ${enUrls.length * 5} URLs in sitemap`);
if (unused.length) console.log("Strings never found (check spelling against the page):\n  " + unused.join("\n  "));

// ---- llms.txt: a plain index of the English pages for AI search engines
{
  const meta = p => { const s = readFileSync(join(PUB, p === "/" ? "index.html" : p.slice(1) + ".html"), "utf8");
    return [s.match(/<title>(.*?)<\/title>/)[1], (s.match(/name="description" content="(.*?)"/) || [])[1]]; };
  const list = f => enUrls.filter(f).sort().map(p => { const [t, d] = meta(p); return `- [${t}](${DOMAIN}${p})${d ? ": " + d : ""}`; }).join("\n");
  writeFileSync(join(PUB, "llms.txt"), `# iptvplayplus

> Free streaming tools and device guides: internet speed calculator, IPTV buffering diagnostic, M3U playlist checker, MAC address formatter, football match time converter and streaming device picker. In English, French, Arabic, Spanish and German (/fr, /ar, /es, /de).

Support: WhatsApp +212 714 910 780.

## Free tools

${list(p => p.startsWith("/tools"))}

## Device guides

${list(p => p.startsWith("/guides"))}

## Site

${list(p => ["/", "/terms", "/privacy"].includes(p))}
`);
}
