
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
if (document.getElementById("ping")) {
/* ---------- 7. ping ---------- */
function pingStats(t, lost, n) {
  const avg = t.reduce((a, b) => a + b, 0) / t.length;
  const jit = t.slice(1).reduce((a, x, i) => a + Math.abs(x - t[i]), 0) / Math.max(1, t.length - 1);
  return { avg, min: Math.min(...t), jit, loss: lost / n * 100 };
}
console.assert(pingStats([10, 20, 10], 1, 4).jit === 10 && pingStats([10, 20, 10], 1, 4).loss === 25, "ping");
async function probe(i) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 2000), t0 = performance.now();
  try { await fetch(`/robots.txt?p=${Date.now()}-${i}`, { cache: "no-store", signal: ctl.signal }); return performance.now() - t0; }
  catch { return null; } finally { clearTimeout(to); }
}
$("png-go").addEventListener("click", async () => {
  const btn = $("png-go"), N = 40, times = [];
  let lost = 0;
  btn.disabled = true; $("png-kv").innerHTML = ""; $("png-out").innerHTML = "";
  await probe(-1);   // warm up the connection, not counted
  for (let i = 0; i < N; i++) {
    const t = await probe(i);
    t === null ? lost++ : times.push(t);
    $("png-big").textContent = `${i + 1} / ${N}`;
  }
  btn.disabled = false;
  if (!times.length) { $("png-big").textContent = "-"; $("png-out").innerHTML = `<div class="result high"><span class="pill">No answer</span><p>Every request failed. Check that you are online and try again.</p></div>`; return; }
  const r = pingStats(times, lost, N);
  $("png-big").textContent = `${fmt(r.avg, 0)} ms`;
  $("png-kv").innerHTML = [["Best ping", `${fmt(r.min, 0)} ms`], ["Jitter", `${fmt(r.jit, 0)} ms`], ["Failed requests", `${fmt(r.loss, 1)} %`]].map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
  const v = r.avg < 60 && r.jit < 15 && r.loss === 0 ? ["low", "Great", "Fast and steady. Live TV, video calls and online games should run smoothly."]
    : r.avg < 120 && r.jit < 30 && r.loss < 2 ? ["med", "OK", "Fine for streaming. Fast online games may feel a little late. Ethernet or 5 GHz Wi-Fi usually helps."]
    : ["high", "Unstable", "High or uneven delay, or lost requests. Expect buffering on live TV. Restart the router, move closer to it or use a cable, then test again."];
  $("png-out").innerHTML = `<div class="result ${v[0]}"><span class="pill">${v[1]}</span><p>${v[2]}</p></div>`;
});



}
if (document.getElementById("screen")) {
/* ---------- 8. screen ---------- */
const SCR_BG = ["#000", "#fff", "#f00", "#0f0", "#00f", "#808080", "linear-gradient(90deg,#000,#fff)", "repeating-linear-gradient(0deg,#fff 0 1px,#000 1px 2px)"];
let scrI = 0;
function scrExit() { $("scr-full").hidden = true; if (document.fullscreenElement) document.exitFullscreen(); }
function scrShow(i) { if (i >= SCR_BG.length) return scrExit(); scrI = Math.max(0, i); $("scr-full").style.background = SCR_BG[scrI]; }
function measureHz() {
  let n = 0, t0 = null;
  const tick = t => { if (t0 === null) t0 = t; else n++; if (t - t0 < 1000) requestAnimationFrame(tick); else $("scr-hz").textContent = `${Math.round(n * 1000 / (t - t0))} Hz`; };
  requestAnimationFrame(tick);
}
function runScr() {
  const dpr = window.devicePixelRatio || 1;
  $("scr-res").textContent = `${Math.round(screen.width * dpr)} × ${Math.round(screen.height * dpr)}`;
  $("scr-kv").innerHTML = [["Screen size in CSS pixels", `${screen.width} × ${screen.height}`], ["Pixel ratio", fmt(dpr, 2)], ["Browser window", `${innerWidth} × ${innerHeight}`],
    ["HDR", matchMedia("(dynamic-range: high)").matches ? "Supported" : "Not detected"], ["Wide colour (P3)", matchMedia("(color-gamut: p3)").matches ? "Supported" : "Not detected"]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
  measureHz();
}
$("scr-go").addEventListener("click", () => { const el = $("scr-full"); scrShow(0); el.hidden = false; el.focus(); if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); });
$("scr-full").addEventListener("click", () => scrShow(scrI + 1));
$("scr-full").addEventListener("keydown", e => { e.preventDefault(); if (e.key === "Escape") scrExit(); else scrShow(e.key === "ArrowLeft" ? scrI - 1 : scrI + 1); });
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) $("scr-full").hidden = true; });


runScr();
}
if (document.getElementById("aspect")) {
/* ---------- 9. aspect ratio ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ratio = (w, h) => { const g = gcd(w, h); return [w / g, h / g]; };
console.assert(ratio(1920, 1080).join(":") === "16:9" && ratio(2560, 1080).join(":") === "64:27", "ratio");
const AR_NAMES = { "16:9": "Widescreen (HD, 4K, most TVs)", "4:3": "Classic TV", "8:5": "16:10 monitor", "64:27": "Ultrawide (sold as 21:9)", "43:18": "Ultrawide (sold as 21:9)", "9:16": "Vertical video", "1:1": "Square", "3:2": "Photo, laptop" };
function runAr() {
  const w = Math.round(+$("ar-w").value), h = Math.round(+$("ar-h").value), nw = +$("ar-nw").value;
  if (!(w > 0 && h > 0)) { $("ar-big").textContent = "-"; $("ar-kv").innerHTML = ""; return; }
  const [a, b] = ratio(w, h);
  $("ar-big").textContent = `${a}:${b}`;
  $("ar-kv").innerHTML = [["Decimal", `${fmt(w / h, 3)}:1`], ["Common name", AR_NAMES[`${a}:${b}`] || "Custom ratio"], ["Height for the new width", nw > 0 ? `${fmt(nw * h / w, 0)} px` : "-"]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
$("ar-form").addEventListener("input", runAr);
$("ar-presets").addEventListener("click", e => { const wh = e.target.dataset.wh; if (!wh) return; [$("ar-w").value, $("ar-h").value] = wh.split("x"); runAr(); });


runAr();
}
if (document.getElementById("mbps")) {
/* ---------- 10. Mbps ---------- */
const UNIT_MBPS = { kbps: 0.001, Mbps: 1, Gbps: 1000, "MB/s": 8, "GB/s": 8000 };
const SIZE_MB = { MB: 1, GB: 1000, TB: 1e6 };
const dlSeconds = (sizeMB, mbps) => sizeMB * 8 / mbps;
console.assert(dlSeconds(1000, 100) === 80, "download time");
const dur = sec => { const s = Math.round(sec); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`; };
console.assert(dur(59.6) === "1 min 0 s" && dur(3720) === "1 h 2 min", "duration");
function runMb() {
  const mbps = +$("mb-v").value * UNIT_MBPS[$("mb-u").value];
  if (!(mbps > 0)) { $("mb-big").textContent = "-"; $("mb-kv").innerHTML = ""; $("mb-time").textContent = "-"; return; }
  $("mb-big").textContent = `${fmt(mbps / 8, 2)} MB/s`;
  $("mb-kv").innerHTML = Object.keys(UNIT_MBPS).map(u => `<span>${u}</span><b>${fmt(mbps / UNIT_MBPS[u], 3)}</b>`).join("");
  const size = +$("mb-size").value * SIZE_MB[$("mb-su").value];
  $("mb-time").textContent = size > 0 ? dur(dlSeconds(size, mbps)) : "-";
}
$("mb-form").addEventListener("input", runMb);


runMb();
}
if (document.getElementById("tv")) {
/* ---------- 11. TV size ---------- */
const TV_W = 16 / Math.hypot(16, 9), TV_H = 9 / Math.hypot(16, 9);
const K40 = 2 * Math.tan(20 * Math.PI / 180), K30 = 2 * Math.tan(15 * Math.PI / 180);   // THX 40°, SMPTE 30°
const distRange = inch => [inch * TV_W / K40, inch * TV_W / K30];                  // inches
const sizeRange = dist => [dist * K30 / TV_W, dist * K40 / TV_W];                  // inches
console.assert(Math.abs(distRange(55)[1] - 89.4) < 0.5 && Math.abs(sizeRange(distRange(55)[0])[1] - 55) < 0.01, "tv");
let tvUnit = "cm";
function runTv() {
  const k = tvUnit === "cm" ? 2.54 : 1, u = tvUnit === "cm" ? "cm" : "in";
  const size = +$("tv-size").value, dist = +$("tv-dist").value / k, eye = +$("tv-eye").value / k;
  const L = n => `${fmt(n * k, 0)} ${u}`;
  if (dist > 0) { const [a, b] = sizeRange(dist); $("tv-big").textContent = `${Math.round(a)} to ${Math.round(b)} in`; } else $("tv-big").textContent = "-";
  const rows = [];
  if (size > 0) { const [d1, d2] = distRange(size); rows.push(["Best distance for this TV", `${L(d1)} to ${L(d2)}`], ["Screen width × height", `${L(size * TV_W)} × ${L(size * TV_H)}`]); }
  if (size > 0 && eye > 0) rows.push(["Centre of the screen at", L(eye)], ["Bottom edge at", L(eye - size * TV_H / 2)], ["Top edge at", L(eye + size * TV_H / 2)]);
  $("tv-kv").innerHTML = rows.map(([k2, v]) => `<span>${k2}</span><b>${v}</b>`).join("");
}
$("tv-form").addEventListener("input", e => {
  if (e.target.id === "tv-unit") {
    const r = e.target.value === "cm" ? 2.54 : 1 / 2.54;
    for (const id of ["tv-dist", "tv-eye"]) $(id).value = Math.round(+$(id).value * r);
    tvUnit = e.target.value;
  }
  runTv();
});


runTv();
}
if (document.getElementById("resolution")) {
/* ---------- 12. resolution ---------- */
const RES_NAMES = [[7680, "8K UHD"], [3840, "4K UHD"], [2560, "QHD (1440p)"], [1920, "Full HD (1080p)"], [1280, "HD (720p)"]];
const resName = w => (RES_NAMES.find(([min]) => w >= min) || [0, "Below HD"])[1];
console.assert(resName(3840) === "4K UHD" && resName(1366) === "HD (720p)" && resName(800) === "Below HD", "res name");
function runRes() {
  const dpr = window.devicePixelRatio || 1, w = Math.round(screen.width * dpr), h = Math.round(screen.height * dpr);
  $("res-big").textContent = `${Math.max(w, h)} × ${Math.min(w, h)}`;
  $("res-name").textContent = resName(Math.max(w, h));
  $("res-kv").innerHTML = [["Screen size in CSS pixels", `${screen.width} × ${screen.height}`], ["Pixel ratio", fmt(dpr, 2)], ["Browser window", `${innerWidth} × ${innerHeight}`], ["Colour depth", `${screen.colorDepth} bit`]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
addEventListener("resize", runRes);


runRes();
}
if (document.getElementById("bitrate")) {
/* ---------- 13. bitrate ---------- */
const BR_BASE = { 720: 5, 1080: 8, 1440: 12, 2160: 20 };   // Mbps at 30 fps, typical streaming
const brMbps = (res, fps) => BR_BASE[res] * (fps == 60 ? 1.5 : 1);
console.assert(brMbps(2160, 30) === 20 && brMbps(1080, 60) === 12, "bitrate");
function runBr() {
  const f = $("br-form"), mbps = brMbps(radio(f, "br-res"), radio(f, "br-fps")), min = +$("br-min").value;
  $("br-big").textContent = `${fmt(mbps, 1)} Mbps`;
  $("br-kv").innerHTML = [["Data per hour", `${fmt(gbPerHour(mbps), 1)} GB`], ["Data for your viewing time", min > 0 ? `${fmt(gbPerHour(mbps) * min / 60, 1)} GB` : "-"], ["Internet speed to aim for", `${fmt(mbps * HEADROOM, 0)} Mbps`]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
$("br-form").addEventListener("input", runBr);


runBr();
}
if (document.getElementById("m3u-editor")) {
/* ---------- 14. M3U editor ---------- */
let meHead = "#EXTM3U", meList = [];
function meSplit(extinf) {
  const i = extinf.indexOf(",", extinf.lastIndexOf('"') + 1);
  const attrs = i < 0 ? extinf : extinf.slice(0, i), name = i < 0 ? "" : extinf.slice(i + 1).trim();
  return { attrs, name, group: (attrs.match(/group-title="([^"]*)"/) || [])[1] || "" };
}
function meParse(text) {
  const lines = text.replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean), out = [];
  let head = "#EXTM3U", cur = null;
  for (const l of lines) {
    if (/^#EXTM3U/i.test(l)) head = l;
    else if (/^#EXTINF/i.test(l)) cur = { ...meSplit(l), keep: true };
    else if (!l.startsWith("#")) { out.push({ ...(cur || { attrs: "#EXTINF:-1", name: l, group: "" }), keep: true, url: l }); cur = null; }
  }
  return { head, list: out };
}
function meLine(c) {
  const g = c.group.replace(/"/g, ""), attrs = /group-title="/.test(c.attrs) ? c.attrs.replace(/group-title="[^"]*"/, `group-title="${g}"`) : g ? `${c.attrs} group-title="${g}"` : c.attrs;
  return `${attrs},${c.name}\n${c.url}`;
}
const meExport = (head, list) => [head, ...list.filter(c => c.keep).map(meLine)].join("\n") + "\n";
{ const t = meParse('#EXTM3U x-tvg-url="e"\n#EXTINF:-1 tvg-id="a" group-title="News",BBC, One\nhttp://x/1\n#EXTINF:-1,Two\nhttp://x/2');
  t.list[1].group = "Kids";
  console.assert(t.list[0].name === "BBC, One" && t.list[0].group === "News" && meExport(t.head, t.list).includes('#EXTINF:-1 group-title="Kids",Two'), "m3u editor");
}
function meRender() {
  const q = $("me-q").value.toLowerCase(), shown = meList.map((c, i) => [c, i]).filter(([c]) => !q || (c.name + " " + c.group).toLowerCase().includes(q));
  $("me-rows").innerHTML = shown.slice(0, 500).map(([c, i]) => `<tr><td><input type="checkbox" data-i="${i}" data-k="keep"${c.keep ? " checked" : ""} aria-label="Keep ${esc(c.name)}"></td><td><input data-i="${i}" data-k="name" value="${esc(c.name)}" aria-label="Channel name"></td><td><input data-i="${i}" data-k="group" value="${esc(c.group)}" aria-label="Group"></td></tr>`).join("");
  const kept = meList.filter(c => c.keep).length;
  $("me-count").textContent = meList.length ? `${meList.length} channels, ${kept} kept${shown.length > 500 ? ", first 500 shown, use the filter" : ""}.` : "";
}
function meLoad() { const p = meParse($("me-in").value); meHead = p.head; meList = p.list; meRender(); }
$("me-load").addEventListener("click", meLoad);
$("me-file").addEventListener("change", async e => { const file = e.target.files[0]; if (!file) return; $("me-in").value = await file.text(); meLoad(); });
$("me-q").addEventListener("input", meRender);
$("me-rows").addEventListener("input", e => { const { i, k } = e.target.dataset; if (i === undefined) return; meList[i][k] = k === "keep" ? e.target.checked : e.target.value; if (k === "keep") meRender(); });
$("me-sort").addEventListener("click", () => { meList.sort((a, b) => a.name.localeCompare(b.name)); meRender(); });
$("me-dupes").addEventListener("click", () => { const seen = new Set(); meList = meList.filter(c => !seen.has(c.url) && seen.add(c.url)); meRender(); });
$("me-save").addEventListener("click", () => {
  if (!meList.length) meLoad();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([meExport(meHead, meList)], { type: "audio/x-mpegurl" }));
  a.download = "playlist-edited.m3u"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});



}
if (document.getElementById("avsync")) {
/* ---------- 15. AV sync ---------- */
let avCtx = null, avBase = 0, avNext = 0, avTimer = 0, avRaf = 0;
function avSchedule() {
  const off = +$("av-off").value / 1000;
  while (avNext < avCtx.currentTime + 1) {
    const t = avNext + off;
    if (t > avCtx.currentTime) {
      const o = avCtx.createOscillator(), g = avCtx.createGain();
      o.frequency.value = 1000; g.gain.value = 0.3; o.connect(g).connect(avCtx.destination); o.start(t); o.stop(t + 0.05);
    }
    avNext += 1;
  }
}
function avDraw() {
  const ts = avCtx.getOutputTimestamp ? avCtx.getOutputTimestamp().contextTime : avCtx.currentTime;   // time now reaching the speakers
  const ph = ts - avBase;
  $("av-flash").classList.toggle("on", ph >= 0 && ph % 1 < 0.08);
  avRaf = requestAnimationFrame(avDraw);
}
function avStop() { clearInterval(avTimer); cancelAnimationFrame(avRaf); $("av-flash").classList.remove("on"); if (avCtx) avCtx.suspend(); }
$("av-go").addEventListener("click", async () => {
  avStop();
  avCtx = avCtx || new AudioContext(); await avCtx.resume();
  avBase = avNext = avCtx.currentTime + 0.5;
  avSchedule(); avTimer = setInterval(avSchedule, 200); avRaf = requestAnimationFrame(avDraw);
});
$("av-stop").addEventListener("click", avStop);
function avAdvice(ms) {
  if (Math.abs(ms) <= 20) return ["low", "In sync", "Sound and picture match. No change needed."];
  return ms > 0 ? ["med", `Picture is ${ms} ms late`, `Add about ${ms} ms of audio delay (AV sync or lip sync setting) on your soundbar, receiver or TV.`]
    : ["med", `Sound is ${-ms} ms late`, `Lower the audio delay by about ${-ms} ms, or turn on automatic lip sync (often in the TV sound settings or HDMI eARC options).`];
}
console.assert(avAdvice(10)[0] === "low" && avAdvice(-80)[2].includes("80 ms"), "av advice");
$("av-off").addEventListener("input", () => {
  const ms = +$("av-off").value, a = avAdvice(ms);
  $("av-val").textContent = `${ms > 0 ? "+" : ""}${ms} ms`;
  $("av-out").innerHTML = `<div class="result ${a[0]}"><span class="pill">${a[1]}</span><p>${a[2]}</p></div>`;
});



}
