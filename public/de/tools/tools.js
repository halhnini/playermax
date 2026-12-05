
const $ = id => document.getElementById(id);
const radio = (form, name) => form.querySelector(`input[name="${name}"]:checked`).value;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 1) => n.toLocaleString("de-DE", { maximumFractionDigits: d });

/* ---------- shared bitrates ---------- */
const BITRATE = { SD: 3, HD: 5, FHD: 8, "4K": 20 };   // Mbps, typical
const HEADROOM = 1.5;
const gbPerHour = mbps => mbps * 3600 / 8 / 1000;     // decimal GB

if (document.getElementById("buffering")) {
/* ---------- 1. buffering ---------- */
function diagnose(i) {
  const need = BITRATE[i.q] * HEADROOM, r = [];
  const fits = Object.keys(BITRATE).filter(q => BITRATE[q] * HEADROOM <= i.speed).pop();
  if (i.speed < need) r.push({ s: 3, t: `Deine Verbindung ist zu langsam für ${i.q}`, d: `${i.q} braucht etwa ${fmt(need, 0)} Mbit/s. Du hast ${fmt(i.speed, 0)}. ${fits ? `Wechsle auf ${fits} für ein stabiles Bild oder buch einen schnelleren Tarif.` : "Selbst SD wird knapp. Prüf deinen Internettarif mit deinem Anbieter."}` });
  if (i.others === "yes" && i.speed < need * 2) r.push({ s: 2, t: "Andere Geräte fressen deine Bandbreite", d: "Downloads, Spiele-Updates und Videoanrufe teilen sich dieselbe Leitung. Pausiere sie während der Spiele oder aktiviere QoS im Router und gib dem TV Vorrang." });
  if (i.conn === "wifi24") r.push({ s: 2, t: "2,4-GHz-WLAN ist überfüllt und langsam", d: "Verbinde dich mit dem 5-GHz-Netz deines Routers oder besser per Ethernet-Kabel. Bei einem Stick behebt ein kleiner Ethernet-Adapter die meisten Aussetzer." });
  if (i.conn === "mobile") r.push({ s: 2, t: "Mobile Datengeschwindigkeit schwankt ständig", d: "4G- und 5G-Speed sinkt, wenn die Funkzelle voll ist. Vergrößere den Puffer im Player und nimm für Live-Sport lieber WLAN." });
  if (i.when === "evening") r.push({ s: 2, t: "Dein Internetanbieter ist zu Stoßzeiten überlastet", d: "Mach um 21 Uhr einen Speedtest und vergleiche mit morgens. Wenn es stark einbricht, kontaktiere deinen Anbieter mit beiden Ergebnissen." });
  if (i.when === "matches") r.push({ s: 2, t: "Die Stream-Quelle ist bei großen Events überlastet", d: "Wenn Millionen gleichzeitig schauen, liegt das Problem oft an der Quelle, nicht bei dir zu Hause. Stell den Player-Puffer auf 10 bis 15 Sekunden und kontaktiere deinen Inhalteanbieter." });
  if (i.when === "channels") r.push({ s: 3, t: "Das Problem sind diese Sender, nicht dein Setup", d: "Wenn andere Sender gut laufen, ist die Quelle dieser Streams schwach. Melde die genauen Sendernamen deinem Inhalteanbieter." });
  if (i.when === "later") r.push({ s: 2, t: "Dein Gerät überhitzt oder hat zu wenig Speicher", d: "Starte es neu, leere den App-Cache und schließ andere Apps. Sticks hinter dem TV werden heiß: Ein HDMI-Verlängerungskabel gibt ihnen Luft." });
  if (i.conn === "wifi5" && i.dev === "stick") r.push({ s: 1, t: "Die WLAN-Antennen von Sticks sind klein", d: "Stell den Router näher oder nutze einen Ethernet-Adapter, wenn es weiter abbricht." });
  if (i.q === "4K" && (i.dev === "phone" || i.dev === "stick")) r.push({ s: 1, t: "4K ist vielleicht zu viel für dein Gerät", d: "Manche Handys und ältere Sticks dekodieren 4K schlecht. Versuch Full HD: Auf den meisten Bildschirmen unter 55 Zoll siehst du keinen Unterschied." });
  r.push({ s: 1, t: "Passe die Player-Einstellungen an", d: "Vergrößere den Puffer, wechsle testweise zwischen Hardware- und Software-Decoder und halte die App aktuell." });
  return r.sort((a, b) => b.s - a.s).slice(0, 4);
}
function runBuf() {
  const f = $("buf-form");
  const res = diagnose({ speed: +$("buf-speed").value || 0, conn: radio(f, "conn"), q: radio(f, "bq"), when: radio(f, "when"), dev: radio(f, "dev"), others: radio(f, "others") });
  const lab = { 3: ["high", "Zuerst beheben"], 2: ["med", "Wahrscheinlich"], 1: ["low", "Einen Versuch wert"] };
  $("buf-out").innerHTML = res.map(x => `<div class="result ${lab[x.s][0]}"><span class="pill">${lab[x.s][1]}</span><h3>${x.t}</h3><p>${x.d}</p></div>`).join("");
}
$("buf-form").addEventListener("input", runBuf);


runBuf();
}
if (document.getElementById("bandwidth")) {
/* ---------- 2. bandwidth ---------- */
let screens = ["FHD", "HD"];
function calcBandwidth(list, hours) {
  const load = list.reduce((s, q) => s + BITRATE[q], 0);
  return { load, speed: Math.ceil(load * HEADROOM), day: gbPerHour(load) * hours, month: gbPerHour(load) * hours * 30 };
}
function renderScreens() {
  $("bw-screens").innerHTML = screens.map((q, i) => `<div class="row-screen"><span class="muted">Bildschirm ${i + 1}</span>
    <select aria-label="Qualität Bildschirm ${i + 1}" data-i="${i}">${Object.keys(BITRATE).map(k => `<option ${k === q ? "selected" : ""}>${k}</option>`).join("")}</select>
    <button class="x" type="button" data-rm="${i}" aria-label="Bildschirm ${i + 1} entfernen" ${screens.length < 2 ? "disabled" : ""}>×</button></div>`).join("");
  runBw();
}
function runBw() {
  const r = calcBandwidth(screens, +$("bw-hours").value || 0);
  $("bw-speed").textContent = r.speed + " Mbps";
  $("bw-load").textContent = r.load + " Mbps";
  $("bw-day").textContent = fmt(r.day) + " GB";
  $("bw-month").textContent = fmt(r.month, 0) + " GB";
}
$("bw-screens").addEventListener("change", e => { if (e.target.dataset.i) { screens[+e.target.dataset.i] = e.target.value; runBw(); } });
$("bw-screens").addEventListener("click", e => { if (e.target.dataset.rm) { screens.splice(+e.target.dataset.rm, 1); renderScreens(); } });
$("bw-add").addEventListener("click", () => { if (screens.length < 8) { screens.push("HD"); renderScreens(); } });
$("bw-hours").addEventListener("input", runBw);


renderScreens();
}
if (document.getElementById("m3u")) {
/* ---------- 3. M3U ---------- */
const URL_OK = /^(https?|rtmp|rtsp|udp|rtp):\/\/\S+$/i;
function parseM3U(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim());
  const out = { header: lines.find(Boolean) || "", entries: [], issues: [] };
  out.hasHeader = out.header.startsWith("#EXTM3U");
  out.epg = (out.header.match(/(?:url-tvg|x-tvg-url)="([^"]+)"/i) || [])[1] || "";
  let cur = null;
  lines.forEach((l, idx) => {
    const n = idx + 1;
    if (!l || l.startsWith("#EXTM3U")) return;
    if (l.startsWith("#EXTINF")) {
      if (cur) out.issues.push(`Zeile ${cur.line}: "${cur.name}" hat keine Stream-URL`);
      const attrs = {}; for (const m of l.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
      cur = { line: n, raw: l, name: (l.split(",").pop() || "").trim() || "(ohne Namen)", attrs };
    } else if (l.startsWith("#")) {
      if (cur && l.startsWith("#EXTGRP:")) cur.attrs["group-title"] ||= l.slice(8).trim();
      if (cur) cur.extra = (cur.extra || []).concat(l);
    } else if (cur) {
      cur.url = l; cur.urlOk = URL_OK.test(l);
      if (!cur.urlOk) out.issues.push(`Zeile ${n}: "${cur.name}" hat eine ungültige URL`);
      out.entries.push(cur); cur = null;
    } else out.issues.push(`Zeile ${n}: URL ohne #EXTINF-Zeile darüber`);
  });
  if (cur) out.issues.push(`Zeile ${cur.line}: "${cur.name}" hat keine Stream-URL`);
  const seenU = new Map(), seenN = new Map();
  out.entries.forEach(e => { seenU.set(e.url, (seenU.get(e.url) || 0) + 1); seenN.set(e.name.toLowerCase(), (seenN.get(e.name.toLowerCase()) || 0) + 1); });
  out.dupUrls = [...seenU.values()].reduce((s, c) => s + c - 1, 0);
  out.dupNames = [...seenN.entries()].filter(([, c]) => c > 1).length;
  out.noTvgId = out.entries.filter(e => !e.attrs["tvg-id"]).length;
  out.noLogo = out.entries.filter(e => !e.attrs["tvg-logo"]).length;
  out.groups = out.entries.reduce((m, e) => { const g = e.attrs["group-title"] || "(ohne Gruppe)"; m[g] = (m[g] || 0) + 1; return m; }, {});
  return out;
}
function cleanM3U(p) {
  const seen = new Set(), keep = p.entries.filter(e => e.urlOk && !seen.has(e.url) && seen.add(e.url));
  return [p.hasHeader ? p.header : "#EXTM3U", ...keep.flatMap(e => [e.raw, ...(e.extra || []), e.url])].join("\n") + "\n";
}
const SAMPLE = `#EXTM3U url-tvg="https://example.com/epg.xml"
#EXTINF:-1 tvg-id="news.one" tvg-logo="https://example.com/n1.png" group-title="News",News One
https://example.com/live/news1.m3u8
#EXTINF:-1 tvg-id="" group-title="News",News Two
https://example.com/live/news2.m3u8
#EXTINF:-1 tvg-id="sport.one" group-title="Sport",Sport One
https://example.com/live/sport1.m3u8
#EXTINF:-1 tvg-id="sport.one" group-title="Sport",Sport One
https://example.com/live/sport1.m3u8
#EXTINF:-1 group-title="Sport",Sport Two
example.com/live/sport2
#EXTINF:-1 group-title="Kids",Kids One`;
let lastClean = "";
function runM3U() {
  const text = $("m3u-text").value;
  if (!text.trim()) { $("m3u-out").innerHTML = '<p class="muted">Füge zuerst eine Playlist ein oder öffne eine Datei.</p>'; return; }
  const p = parseM3U(text); lastClean = cleanM3U(p);
  const bad = p.entries.filter(e => !e.urlOk).length;
  const removed = p.entries.length - lastClean.split("\n").filter(l => l && !l.startsWith("#")).length;
  const groups = Object.entries(p.groups).sort((a, b) => b[1] - a[1]);
  $("m3u-out").innerHTML = `
    <div><p class="muted">Gefundene Sender</p><p class="big">${p.entries.length.toLocaleString("de-DE")}</p></div>
    <dl class="kv">
      <dt>#EXTM3U-Kopfzeile</dt><dd>${p.hasHeader ? "OK" : "Fehlt"}</dd>
      <dt>EPG-Guide-Link</dt><dd>${p.epg ? "Gefunden" : "Fehlt"}</dd>
      <dt>Gruppen</dt><dd>${groups.length}</dd>
      <dt>Doppelte Streams</dt><dd>${p.dupUrls}</dd>
      <dt>Mehrfach verwendete Namen</dt><dd>${p.dupNames}</dd>
      <dt>Ungültige URLs</dt><dd>${bad}</dd>
      <dt>Fehlende EPG-ID (tvg-id)</dt><dd>${p.noTvgId}</dd>
      <dt>Fehlendes Logo</dt><dd>${p.noLogo}</dd>
    </dl>
    ${p.issues.length ? `<h3>Probleme (${p.issues.length})</h3><ul class="issues">${p.issues.slice(0, 200).map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : '<div class="result low"><span class="pill">Sauber</span><p>Keine defekten Zeilen gefunden.</p></div>'}
    <div class="tablewrap"><table><thead><tr><th>Gruppe</th><th>Sender</th></tr></thead><tbody>${groups.slice(0, 15).map(([g, c]) => `<tr><td>${esc(g)}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>
    <div class="copyrow"><button class="btn btn-solid btn-sm" type="button" id="m3u-copy">Bereinigte Playlist kopieren</button><span class="muted" id="m3u-copied">${removed} ${removed === 1 ? "Eintrag" : "Einträge"} entfernt (Duplikate und ungültige URLs).</span></div>
    <p class="note">Geprüft wird die Struktur der Datei. Ob jeder Stream online ist, wird nicht getestet.</p>`;
}
$("m3u-run").addEventListener("click", runM3U);
$("m3u-sample").addEventListener("click", () => { $("m3u-text").value = SAMPLE; runM3U(); });
$("m3u-file").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $("m3u-text").value = r.result; runM3U(); }; r.readAsText(f); });
$("m3u-out").addEventListener("click", async e => {
  if (e.target.id !== "m3u-copy") return;
  try { await navigator.clipboard.writeText(lastClean); $("m3u-copied").textContent = "Kopiert. Füg es in eine neue .m3u-Datei ein."; }
  catch { $("m3u-text").value = lastClean; $("m3u-text").select(); $("m3u-copied").textContent = "Kopieren vom Browser blockiert: Die bereinigte Playlist ist im Feld markiert, drück Strg+C."; }
});



}
if (document.getElementById("mac")) {
/* ---------- 4. MAC ---------- */
function parseMac(s) {
  const hex = s.replace(/[^0-9a-f]/gi, "").toUpperCase();
  if (hex.length !== 12) return { ok: false, len: hex.length };
  const pairs = hex.match(/../g), first = parseInt(pairs[0], 16);
  return { ok: true, colon: pairs.join(":"), dash: pairs.join("-"), plain: hex.toLowerCase(), multicast: !!(first & 1), local: !!(first & 2), zero: /^0+$/.test(hex) };
}
function runMac() {
  const m = parseMac($("mac-in").value);
  if (!m.ok) { $("mac-out").innerHTML = `<div class="result high"><span class="pill">Ungültig</span><p>Eine MAC-Adresse hat 12 Zeichen (0 bis 9, A bis F). Du hast ${m.len} eingegeben.</p></div>`; return; }
  const warn = m.zero ? ["high", "Ungültig", "Nur Nullen ist keine echte Geräteadresse."]
    : m.multicast ? ["high", "Keine Geräteadresse", "Das ist eine Gruppenadresse (Multicast). Prüf, ob du sie richtig kopiert hast."]
    : m.local ? ["med", "Zufallsadresse", "Das sieht nach einer zufällig erzeugten Adresse aus, typisch für Handys mit aktivem WLAN-Datenschutz. Nimm stattdessen die MAC aus der Player-App."]
    : ["low", "Sieht gut aus", "Gültiges Format für ein Gerät."];
  $("mac-out").innerHTML = `<div class="result ${warn[0]}"><span class="pill">${warn[1]}</span><p>${warn[2]}</p></div>` +
    [["Standard", m.colon], ["Mit Bindestrichen", m.dash], ["Ohne Trennzeichen", m.plain]].map(([l, v]) => `<div class="fmt"><span class="muted">${l}</span><code>${v}</code><button class="btn btn-sm" type="button" data-copy="${v}">Kopieren</button></div>`).join("");
}
$("mac-in").addEventListener("input", runMac);
$("mac-out").addEventListener("click", async e => {
  const v = e.target.dataset.copy; if (!v) return;
  try { await navigator.clipboard.writeText(v); e.target.textContent = "Kopiert"; } catch { e.target.textContent = "Markieren"; }
  setTimeout(() => { e.target.textContent = "Kopieren"; }, 1500);
});


runMac();
}
if (document.getElementById("match-times")) {
/* ---------- 5. match times ---------- */
const LEAGUES = [
  ["Botola Pro (Marokko)", "Africa/Casablanca"], ["Premier League (England)", "Europe/London"], ["LaLiga (Spanien)", "Europe/Madrid"],
  ["Serie A (Italien)", "Europe/Rome"], ["Bundesliga (Deutschland)", "Europe/Berlin"], ["Ligue 1 (Frankreich)", "Europe/Paris"],
  ["UEFA Champions League (MEZ)", "Europe/Paris"], ["Saudi Pro League", "Asia/Riyadh"], ["Ägyptische Premier League", "Africa/Cairo"],
  ["Süper Lig (Türkei)", "Europe/Istanbul"], ["MLS (US-Ostküstenzeit)", "America/New_York"], ["Liga Portugal", "Europe/Lisbon"]
];
const CITIES = [["Casablanca", "Africa/Casablanca"], ["Paris", "Europe/Paris"], ["London", "Europe/London"], ["Dubai", "Asia/Dubai"], ["Riad", "Asia/Riyadh"], ["Kairo", "Africa/Cairo"], ["New York", "America/New_York"], ["Montreal", "America/Toronto"]];
function tzOffset(utcMs, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(utcMs).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
}
function wallToUtc(date, time, tz) {
  const [y, mo, d] = date.split("-").map(Number), [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let utc = guess - tzOffset(guess, tz);
  return guess - tzOffset(utc, tz);   // second pass settles DST edges
}
const showIn = (utc, tz, opt) => new Intl.DateTimeFormat("de-DE", { timeZone: tz, ...opt }).format(utc);
const ymd = (utc, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(utc);
function runMt() {
  const tzL = $("mt-league").value, mine = $("mt-mine").value, date = $("mt-date").value, time = $("mt-time").value;
  if (!date || !time) return;
  const utc = wallToUtc(date, time, tzL);
  $("mt-big").textContent = showIn(utc, mine, { hour: "2-digit", minute: "2-digit" });
  $("mt-day").textContent = showIn(utc, mine, { weekday: "long", day: "numeric", month: "long" }) + (ymd(utc, mine) !== date ? " (anderer Tag als das Ligadatum)" : "");
  $("mt-table").innerHTML = CITIES.map(([c, tz]) => `<tr><td>${c}</td><td>${showIn(utc, tz, { weekday: "short", hour: "2-digit", minute: "2-digit" })}</td></tr>`).join("");
}
$("mt-league").innerHTML = LEAGUES.map(([n, tz], i) => `<option value="${tz}" ${i === 0 ? "selected" : ""}>${n}</option>`).join("");
const myTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const zoneList = [...new Set([myTz, ...CITIES.map(c => c[1]), ...LEAGUES.map(l => l[1])])];
$("mt-mine").innerHTML = zoneList.map(z => `<option value="${z}">${z.replace(/_/g, " ")}${z === myTz ? " (erkannt)" : ""}</option>`).join("");
$("mt-date").value = new Date().toLocaleDateString("en-CA");
$("mt-form").addEventListener("input", runMt);


runMt();
}
if (document.getElementById("device")) {
/* ---------- 6. device ---------- */
// To earn affiliate revenue, add your own links in the "link" fields below.
function pickDevice(tv, prio, budget) {
  const tvApp = { t: "Nutze die App auf deinem TV", d: "Keine zusätzliche Hardware. Installier den Player aus dem App-Store deines TVs und schließ den TV möglichst per Kabel an.", link: "" };
  const stick = { t: "Ein 4K-Streaming-Stick", d: "Günstig, kommt in den HDMI-Port und läuft an jedem TV. Für Live-Sport einen Ethernet-Adapter dazunehmen.", link: "" };
  const box = { t: "Eine Android-TV-/Google-TV-Box mit Ethernet", d: "Die stabilste Lösung für Live-Sport und 4K: mehr Speicher, bessere Kühlung und Kabelverbindung.", link: "" };
  const phone = { t: "Dein Handy oder Tablet", d: "Schau überall und streame zu Hause auf den TV.", link: "" };
  const laptop = { t: "Ein Laptop mit HDMI-Kabel", d: "Kostet nichts, wenn du beides hast. Gut für den Anfang, im Alltag weniger bequem.", link: "" };
  if (prio === "travel") return [phone, budget === "0" ? tvApp : stick];
  if (tv === "sl" || tv === "atv") {
    if ((prio === "stable" || prio === "4k") && budget === "mid") return [box, tvApp];
    return [tvApp, budget === "0" ? laptop : stick];
  }
  if (budget === "0") return [laptop, phone];
  if (budget === "mid" || prio === "stable" || prio === "4k") return budget === "low" ? [stick, box] : [box, stick];
  return [stick, box];
}
function runDv() {
  const f = $("dv-form"), [main, alt] = pickDevice(radio(f, "tv"), radio(f, "prio"), radio(f, "budget"));
  const a = x => x.link ? ` <a href="${x.link}" target="_blank" rel="noopener sponsored">Optionen ansehen</a>` : "";
  $("dv-out").innerHTML = `<p class="muted">Unsere Wahl</p><div class="result low"><h3>${main.t}</h3><p>${main.d}${a(main)}</p></div>
    <p class="muted">Auch gut</p><div class="result"><h3>${alt.t}</h3><p>${alt.d}${a(alt)}</p></div>`;
}
$("dv-form").addEventListener("input", runDv);


runDv();
}
