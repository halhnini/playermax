
const $ = id => document.getElementById(id);
const radio = (form, name) => form.querySelector(`input[name="${name}"]:checked`).value;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 1) => n.toLocaleString("en-US", { maximumFractionDigits: d });

/* ---------- shared bitrates ---------- */
const BITRATE = { SD: 3, HD: 5, FHD: 8, "4K": 20 };   // Mbps, typical
const HEADROOM = 1.5;
const gbPerHour = mbps => mbps * 3600 / 8 / 1000;     // decimal GB
console.assert(gbPerHour(5) === 2.25, "GB/hour");

if (document.getElementById("buffering")) {
/* ---------- 1. buffering ---------- */
function diagnose(i) {
  const need = BITRATE[i.q] * HEADROOM, r = [];
  const fits = Object.keys(BITRATE).filter(q => BITRATE[q] * HEADROOM <= i.speed).pop();
  if (i.speed < need) r.push({ s: 3, t: `Your connection is too slow for ${i.q}`, d: `${i.q} needs about ${fmt(need, 0)} Mbps. You have ${fmt(i.speed, 0)}. ${fits ? `Switch to ${fits} for a stable picture, or upgrade your plan.` : "Even SD will struggle. Check your internet plan with your provider."}` });
  if (i.others === "yes" && i.speed < need * 2) r.push({ s: 2, t: "Other devices are eating your bandwidth", d: "Downloads, game updates and video calls share the same line. Pause them during matches, or turn on QoS in your router and give priority to the TV." });
  if (i.conn === "wifi24") r.push({ s: 2, t: "2.4 GHz Wi-Fi is crowded and slow", d: "Connect to your router's 5 GHz network, or better, use an Ethernet cable. On a stick, a small Ethernet adapter fixes most drops." });
  if (i.conn === "mobile") r.push({ s: 2, t: "Mobile data speed changes all the time", d: "4G and 5G speeds drop when the cell is busy. Raise the buffer size in your player and prefer Wi-Fi for live sport." });
  if (i.when === "evening") r.push({ s: 2, t: "Your internet provider is congested at peak hours", d: "Run a speed test at 9 pm and compare with the morning. If it drops a lot, contact your provider with both results." });
  if (i.when === "matches") r.push({ s: 2, t: "The stream source is overloaded during big events", d: "When millions watch at once, the problem is often upstream, not in your home. Raise the player buffer to 10 to 15 seconds and contact your content provider." });
  if (i.when === "channels") r.push({ s: 3, t: "The problem is those channels, not your setup", d: "If other channels play fine, the source of those streams is weak. Report the exact channel names to your content provider." });
  if (i.when === "later") r.push({ s: 2, t: "Your device is overheating or running out of memory", d: "Restart it, clear the app cache and close other apps. Sticks behind the TV get hot: an HDMI extender cable gives them air." });
  if (i.conn === "wifi5" && i.dev === "stick") r.push({ s: 1, t: "Stick Wi-Fi antennas are small", d: "Move the router closer or add an Ethernet adapter if drops continue." });
  if (i.q === "4K" && (i.dev === "phone" || i.dev === "stick")) r.push({ s: 1, t: "4K may be more than your device handles well", d: "Some phones and older sticks decode 4K poorly. Try Full HD: on most screens under 55 inches you won't see the difference." });
  r.push({ s: 1, t: "Tune your player settings", d: "Increase the buffer size, try switching between hardware and software decoder, and keep the app updated." });
  return r.sort((a, b) => b.s - a.s).slice(0, 4);
}
console.assert(diagnose({ speed: 5, q: "4K", conn: "eth", when: "always", dev: "pc", others: "no" })[0].t.includes("too slow"), "slow first");
function runBuf() {
  const f = $("buf-form");
  const res = diagnose({ speed: +$("buf-speed").value || 0, conn: radio(f, "conn"), q: radio(f, "bq"), when: radio(f, "when"), dev: radio(f, "dev"), others: radio(f, "others") });
  const lab = { 3: ["high", "Fix first"], 2: ["med", "Likely"], 1: ["low", "Worth a try"] };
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
console.assert(calcBandwidth(["HD"], 2).month === 135, "bw month");
function renderScreens() {
  $("bw-screens").innerHTML = screens.map((q, i) => `<div class="row-screen"><span class="muted">Screen ${i + 1}</span>
    <select aria-label="Screen ${i + 1} quality" data-i="${i}">${Object.keys(BITRATE).map(k => `<option ${k === q ? "selected" : ""}>${k}</option>`).join("")}</select>
    <button class="x" type="button" data-rm="${i}" aria-label="Remove screen ${i + 1}" ${screens.length < 2 ? "disabled" : ""}>×</button></div>`).join("");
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
      if (cur) out.issues.push(`Line ${cur.line}: "${cur.name}" has no stream URL`);
      const attrs = {}; for (const m of l.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
      cur = { line: n, raw: l, name: (l.split(",").pop() || "").trim() || "(no name)", attrs };
    } else if (l.startsWith("#")) {
      if (cur && l.startsWith("#EXTGRP:")) cur.attrs["group-title"] ||= l.slice(8).trim();
      if (cur) cur.extra = (cur.extra || []).concat(l);
    } else if (cur) {
      cur.url = l; cur.urlOk = URL_OK.test(l);
      if (!cur.urlOk) out.issues.push(`Line ${n}: "${cur.name}" has an invalid URL`);
      out.entries.push(cur); cur = null;
    } else out.issues.push(`Line ${n}: URL without an #EXTINF line above it`);
  });
  if (cur) out.issues.push(`Line ${cur.line}: "${cur.name}" has no stream URL`);
  const seenU = new Map(), seenN = new Map();
  out.entries.forEach(e => { seenU.set(e.url, (seenU.get(e.url) || 0) + 1); seenN.set(e.name.toLowerCase(), (seenN.get(e.name.toLowerCase()) || 0) + 1); });
  out.dupUrls = [...seenU.values()].reduce((s, c) => s + c - 1, 0);
  out.dupNames = [...seenN.entries()].filter(([, c]) => c > 1).length;
  out.noTvgId = out.entries.filter(e => !e.attrs["tvg-id"]).length;
  out.noLogo = out.entries.filter(e => !e.attrs["tvg-logo"]).length;
  out.groups = out.entries.reduce((m, e) => { const g = e.attrs["group-title"] || "(no group)"; m[g] = (m[g] || 0) + 1; return m; }, {});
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
{ const t = parseM3U(SAMPLE); console.assert(t.entries.length === 5 && t.dupUrls === 1 && t.issues.length === 2 && t.noTvgId === 2 && cleanM3U(t).split("\n").filter(l => l.startsWith("http")).length === 3, "m3u parse"); }
let lastClean = "";
function runM3U() {
  const text = $("m3u-text").value;
  if (!text.trim()) { $("m3u-out").innerHTML = '<p class="muted">Paste a playlist or open a file first.</p>'; return; }
  const p = parseM3U(text); lastClean = cleanM3U(p);
  const bad = p.entries.filter(e => !e.urlOk).length;
  const removed = p.entries.length - lastClean.split("\n").filter(l => l && !l.startsWith("#")).length;
  const groups = Object.entries(p.groups).sort((a, b) => b[1] - a[1]);
  $("m3u-out").innerHTML = `
    <div><p class="muted">Channels found</p><p class="big">${p.entries.length.toLocaleString("en-US")}</p></div>
    <dl class="kv">
      <dt>#EXTM3U header</dt><dd>${p.hasHeader ? "OK" : "Missing"}</dd>
      <dt>EPG guide link</dt><dd>${p.epg ? "Found" : "Missing"}</dd>
      <dt>Groups</dt><dd>${groups.length}</dd>
      <dt>Duplicate streams</dt><dd>${p.dupUrls}</dd>
      <dt>Names used twice or more</dt><dd>${p.dupNames}</dd>
      <dt>Invalid URLs</dt><dd>${bad}</dd>
      <dt>Missing EPG id (tvg-id)</dt><dd>${p.noTvgId}</dd>
      <dt>Missing logo</dt><dd>${p.noLogo}</dd>
    </dl>
    ${p.issues.length ? `<h3>Problems (${p.issues.length})</h3><ul class="issues">${p.issues.slice(0, 200).map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : '<div class="result low"><span class="pill">Clean</span><p>No broken lines found.</p></div>'}
    <div class="tablewrap"><table><thead><tr><th>Group</th><th>Channels</th></tr></thead><tbody>${groups.slice(0, 15).map(([g, c]) => `<tr><td>${esc(g)}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>
    <div class="copyrow"><button class="btn btn-solid btn-sm" type="button" id="m3u-copy">Copy cleaned playlist</button><span class="muted" id="m3u-copied">${removed} entr${removed === 1 ? "y" : "ies"} removed (duplicates and invalid URLs).</span></div>
    <p class="note">This checks the structure of the file. It does not test whether each stream is online.</p>`;
}
$("m3u-run").addEventListener("click", runM3U);
$("m3u-sample").addEventListener("click", () => { $("m3u-text").value = SAMPLE; runM3U(); });
$("m3u-file").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $("m3u-text").value = r.result; runM3U(); }; r.readAsText(f); });
$("m3u-out").addEventListener("click", async e => {
  if (e.target.id !== "m3u-copy") return;
  try { await navigator.clipboard.writeText(lastClean); $("m3u-copied").textContent = "Copied. Paste it into a new .m3u file."; }
  catch { $("m3u-text").value = lastClean; $("m3u-text").select(); $("m3u-copied").textContent = "Copy blocked by your browser: the cleaned playlist is now selected in the box, press Ctrl+C."; }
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
console.assert(parseMac("00-1a.2b 3c:4d5e").colon === "00:1A:2B:3C:4D:5E" && parseMac("02aabbccddee").local && !parseMac("123").ok, "mac");
function runMac() {
  const m = parseMac($("mac-in").value);
  if (!m.ok) { $("mac-out").innerHTML = `<div class="result high"><span class="pill">Not valid</span><p>A MAC address has 12 characters (0 to 9, A to F). You typed ${m.len}.</p></div>`; return; }
  const warn = m.zero ? ["high", "Not valid", "All zeros is not a real device address."]
    : m.multicast ? ["high", "Not a device address", "This is a group (multicast) address. Check that you copied it correctly."]
    : m.local ? ["med", "Random address", "This looks like a randomly generated address, common on phones with Wi-Fi privacy on. Use the MAC shown inside the player app instead."]
    : ["low", "Looks good", "Valid format for a device."];
  $("mac-out").innerHTML = `<div class="result ${warn[0]}"><span class="pill">${warn[1]}</span><p>${warn[2]}</p></div>` +
    [["Standard", m.colon], ["With dashes", m.dash], ["Plain", m.plain]].map(([l, v]) => `<div class="fmt"><span class="muted">${l}</span><code>${v}</code><button class="btn btn-sm" type="button" data-copy="${v}">Copy</button></div>`).join("");
}
$("mac-in").addEventListener("input", runMac);
$("mac-out").addEventListener("click", async e => {
  const v = e.target.dataset.copy; if (!v) return;
  try { await navigator.clipboard.writeText(v); e.target.textContent = "Copied"; } catch { e.target.textContent = "Select it"; }
  setTimeout(() => { e.target.textContent = "Copy"; }, 1500);
});


runMac();
}
if (document.getElementById("match-times")) {
/* ---------- 5. match times ---------- */
const LEAGUES = [
  ["Botola Pro (Morocco)", "Africa/Casablanca"], ["Premier League (England)", "Europe/London"], ["LaLiga (Spain)", "Europe/Madrid"],
  ["Serie A (Italy)", "Europe/Rome"], ["Bundesliga (Germany)", "Europe/Berlin"], ["Ligue 1 (France)", "Europe/Paris"],
  ["UEFA Champions League (CET)", "Europe/Paris"], ["Saudi Pro League", "Asia/Riyadh"], ["Egyptian Premier League", "Africa/Cairo"],
  ["Süper Lig (Turkey)", "Europe/Istanbul"], ["MLS (US Eastern)", "America/New_York"], ["Liga Portugal", "Europe/Lisbon"]
];
const CITIES = [["Casablanca", "Africa/Casablanca"], ["Paris", "Europe/Paris"], ["London", "Europe/London"], ["Dubai", "Asia/Dubai"], ["Riyadh", "Asia/Riyadh"], ["Cairo", "Africa/Cairo"], ["New York", "America/New_York"], ["Montreal", "America/Toronto"]];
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
console.assert(new Date(wallToUtc("2026-07-01", "21:00", "Europe/Madrid")).toISOString() === "2026-07-01T19:00:00.000Z", "tz summer");
console.assert(new Date(wallToUtc("2026-01-15", "20:00", "Europe/London")).toISOString() === "2026-01-15T20:00:00.000Z", "tz winter");
const showIn = (utc, tz, opt) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...opt }).format(utc);
const ymd = (utc, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(utc);
function runMt() {
  const tzL = $("mt-league").value, mine = $("mt-mine").value, date = $("mt-date").value, time = $("mt-time").value;
  if (!date || !time) return;
  const utc = wallToUtc(date, time, tzL);
  $("mt-big").textContent = showIn(utc, mine, { hour: "2-digit", minute: "2-digit" });
  $("mt-day").textContent = showIn(utc, mine, { weekday: "long", day: "numeric", month: "long" }) + (ymd(utc, mine) !== date ? " (different day from the league date)" : "");
  $("mt-table").innerHTML = CITIES.map(([c, tz]) => `<tr><td>${c}</td><td>${showIn(utc, tz, { weekday: "short", hour: "2-digit", minute: "2-digit" })}</td></tr>`).join("");
}
$("mt-league").innerHTML = LEAGUES.map(([n, tz], i) => `<option value="${tz}" ${i === 0 ? "selected" : ""}>${n}</option>`).join("");
const myTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const zoneList = [...new Set([myTz, ...CITIES.map(c => c[1]), ...LEAGUES.map(l => l[1])])];
$("mt-mine").innerHTML = zoneList.map(z => `<option value="${z}">${z.replace(/_/g, " ")}${z === myTz ? " (detected)" : ""}</option>`).join("");
$("mt-date").value = new Date().toLocaleDateString("en-CA");
$("mt-form").addEventListener("input", runMt);


runMt();
}
if (document.getElementById("device")) {
/* ---------- 6. device ---------- */
// To earn affiliate revenue, add your own links in the "link" fields below.
function pickDevice(tv, prio, budget) {
  const tvApp = { t: "Use the app built into your TV", d: "No extra hardware. Install the player from your TV's app store and connect the TV with a cable if you can.", link: "" };
  const stick = { t: "A 4K streaming stick", d: "Cheap, plugs into HDMI and works on any TV. Add an Ethernet adapter for live sport.", link: "" };
  const box = { t: "An Android TV / Google TV box with Ethernet", d: "The most stable option for live sport and 4K: more memory, better cooling and a wired connection.", link: "" };
  const phone = { t: "Your phone or tablet", d: "Watch anywhere, and cast to a TV when you're home.", link: "" };
  const laptop = { t: "A laptop with an HDMI cable", d: "Zero cost if you already own both. Fine to start, less comfortable every day.", link: "" };
  if (prio === "travel") return [phone, budget === "0" ? tvApp : stick];
  if (tv === "sl" || tv === "atv") {
    if ((prio === "stable" || prio === "4k") && budget === "mid") return [box, tvApp];
    return [tvApp, budget === "0" ? laptop : stick];
  }
  if (budget === "0") return [laptop, phone];
  if (budget === "mid" || prio === "stable" || prio === "4k") return budget === "low" ? [stick, box] : [box, stick];
  return [stick, box];
}
console.assert(pickDevice("none", "stable", "mid")[0].t.includes("box") && pickDevice("sl", "simple", "0")[0].t.includes("TV"), "device");
function runDv() {
  const f = $("dv-form"), [main, alt] = pickDevice(radio(f, "tv"), radio(f, "prio"), radio(f, "budget"));
  const a = x => x.link ? ` <a href="${x.link}" target="_blank" rel="noopener sponsored">See options</a>` : "";
  $("dv-out").innerHTML = `<p class="muted">Our pick</p><div class="result low"><h3>${main.t}</h3><p>${main.d}${a(main)}</p></div>
    <p class="muted">Also good</p><div class="result"><h3>${alt.t}</h3><p>${alt.d}${a(alt)}</p></div>`;
}
$("dv-form").addEventListener("input", runDv);


runDv();
}
