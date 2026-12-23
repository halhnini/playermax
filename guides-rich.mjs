// Full articles that replace the short template for a guide. Menu steps were checked against the linked maker pages on 23 Dec 2026.
// Every sentence here needs a block in i18n/strings-pseo.txt.
const table = (h, rows) => `<div class="tablewrap"><table><thead><tr>${h.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>
${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("\n")}
</tbody></table></div>`;
const list = (tag, items) => `<${tag}>\n${items.map(i => `<li>${i}</li>`).join("\n")}\n</${tag}>`;

export const RICH = {
  "buffering/lg-tv": {
    desc: "LG TV keeps buffering? Find the cause in two tests, then follow the right Quick Start+, Wi-Fi and app menus for your webOS version.",
    html: `<p>When an LG TV buffers, the cause is usually the connection, a single app, or a TV that has not fully restarted for weeks. Two quick tests tell you which one it is.</p>
<h2>Find the cause first</h2>
${list("ol", ["<b>Open a second streaming app.</b> If only one app buffers, skip to the app section below.",
  "<b>Connect the TV to your phone hotspot for two minutes.</b> If the picture becomes smooth, the TV is fine and the problem is your router or your internet line."])}
<h2>Check your webOS version</h2>
<p>Press the Settings button or the Mute button on the remote three times in a row. The TV shows its webOS version. LG moved its menus in 2021, 2023 and 2026, so many guides online send you to the wrong place.</p>
<h2>Turn off Quick Start+, then unplug the TV</h2>
<p>Quick Start+ keeps the TV on standby instead of switching it off, so a small error can stay in memory. LG recommends turning it off when a streaming app freezes.</p>
${table(["Your TV", "Path to Quick Start+"], [
  ["2026 and later (webOS 26)", "Settings › All Settings › System › Additional Settings › Quick Start+"],
  ["2023 to 2025 (webOS 23 to 25)", "Settings › All Settings › General › System › Additional Settings › Quick Start+"],
  ["2021 and 2022 (webOS 6 and 22)", "Settings › All Settings › General › Devices › TV Management › Quick Start+"],
  ["2020 (webOS 5)", "Settings › All Settings › General › Additional Settings › Quick Start+"],
  ["2019 and older", "Settings › All Settings › General › Quick Start+"]])}
<p>Then pull the power plug, wait a minute and plug it back in. The remote alone does not restart the TV fully while Quick Start+ is on.</p>
<h2>Fix the connection</h2>
${list("ol", ["<b>Restart the router.</b> Unplug it, wait 5 seconds, plug it back in and give it two minutes.",
  "<b>Use a network cable if you can.</b> Run it from the router to the LAN port on the TV. With most routers the TV connects without any setting.",
  "<b>On Wi-Fi, choose the 5 GHz network.</b> It is usually faster and less crowded than 2.4 GHz. On 2021 to 2025 models, open Settings › All Settings › General › Network › Wi-Fi Connection. On 2026 models, Network is under System."])}
<h2>If only one app buffers</h2>
<p>LG TVs have no button to clear the cache of an app. LG advises you to delete the app and install it again. Keep your login or playlist link at hand, because the app will ask for it.</p>
${list("ol", ["On the Home screen, move to the app and hold the wheel (OK) button for 3 seconds.",
  "Select the trash or X icon above the app and confirm.", "Open Apps, search for the same app and install it."])}
<h2>If it still buffers</h2>
${list("ul", ["<b>Update the TV.</b> On 2020 and newer models: Settings › All Settings › Support › Software Update. On older ones: Settings › All Settings › General › About This TV.",
  "<b>Free some memory.</b> On 2025 and 2026 models: Settings › All Settings › Support › Memory Optimizer.",
  "<b>Try Full HD instead of 4K.</b> If Full HD is smooth, your line is too slow for 4K. The <a href=\"/tools/iptv-internet-speed-calculator\">internet speed calculator</a> shows how much you need.",
  "<b>Keep the factory reset for last.</b> It deletes your apps, accounts and picture settings, and it does nothing for a slow connection."])}
<p>Still not sure where the problem is? Run the <a href="/tools/iptv-buffering-fix">1-minute buffering diagnostic</a> while the stream is stuttering.</p>`,
    sources: [["LG support: streaming app freezes on an LG TV", "https://www.lg.com/bd/support/product-help/CT40008206-20155578114028"],
      ["LG user guide, 2025 models", "http://kr.eguide.lgappstv.com/manual/w25/w25_eu09/eng.html"],
      ["LG user guide, 2026 models", "http://kr.eguide.lgappstv.com/manual/w26_tv/w26_eu04/eng.html"]],
    faq: [["Is it safe to turn off Quick Start+?", "Yes. The only difference is that the TV takes a little longer to switch on. You can turn it back on at any time."],
      ["Why does my LG TV buffer when my phone works fine on the same Wi-Fi?", "The phone is often closer to the router or on a faster Wi-Fi band. Test the TV with a network cable or a phone hotspot. If that is smooth, the Wi-Fi signal at the TV is the problem."]]
  },
  "mac-address/hisense-tv": {
    desc: "Find the MAC address on any Hisense TV: menu paths for VIDAA, Google TV, Android TV, Roku TV and Fire TV, and what to do if it is missing.",
    html: `<p>Hisense sells TVs with five different systems, and each one keeps the MAC address in a different menu. Find your system first, then follow one line of the table.</p>
<h2>Which system does your Hisense TV use?</h2>
${list("ul", ["<b>Google TV or Android TV:</b> the TV asked for a Google account during setup. If Settings contains Device Preferences, it is Android TV.",
  "<b>Roku TV:</b> the remote has a purple direction pad and the Roku logo.",
  "<b>Fire TV:</b> the remote has an Alexa button and the apps come from Amazon.",
  "<b>VIDAA:</b> none of the above. This is the system Hisense makes itself."])}
<h2>Menu path for each system</h2>
${table(["TV system", "Where the MAC address is"], [
  ["VIDAA", "Settings › Network › Internet Connection › Network Information"],
  ["Google TV", "Settings › System › About › Status"],
  ["Android TV", "Settings › Device Preferences › About › Status"],
  ["Roku TV", "Settings › Network › About"],
  ["Fire TV", "Settings › My Fire TV › About › Network"]])}
<p>On some VIDAA versions the Network menu sits inside a menu called Connection. VIDAA also shows network details under Settings › Support › System Info › Network Connection.</p>
<h2>Which address should you copy?</h2>
${list("ul", ["<b>Wi-Fi or cable.</b> The two connections have different MAC addresses. Copy the one for the connection you use now. If you later switch from Wi-Fi to a cable, the address changes.",
  "<b>Not the Bluetooth address.</b> Google TV and Android TV list it on the same Status screen, and it looks exactly the same.",
  "<b>The address in your app comes first.</b> Some player apps show their own MAC address on the start screen. If yours does, use that one and not the address of the TV."])}
<p>A MAC address has 12 characters, only digits and the letters A to F, for example 00:1A:2B:3C:4D:5E. An 8 is easily read as a B, so paste yours into the <a href="/tools/mac-address-formatter">MAC address formatter</a> to check it and get the format your app expects.</p>
<h2>If the address does not appear</h2>
${list("ol", ["<b>Connect the TV first.</b> Join your Wi-Fi or plug in a cable, then open the menu again.",
  "<b>Look in your router.</b> Its app or web page lists the connected devices with their MAC addresses. Switch the TV off and on again to see which entry is the TV.",
  "<b>Open the manual of your model.</b> Menu names change between models. The model number is on the label on the back of the TV. Search for it on the Hisense support site."])}`,
    sources: [["Hisense manual, VIDAA model A6GV", "https://assets.hisense-usa.com/assets/ProductDownloads/474/049fe3952c/55A6GV-user-manual.pdf"],
      ["Hisense manual, Google TV model U7H", "https://assets.hisense-usa.com/assets/ProductDownloads/470/aa9666a84e/85U7H-user-manual.pdf"],
      ["Hisense manual, Android TV model A45FH", "https://assets.hisense-usa.com/assets/ProductDownloads/438/2ef3150a92/32A45FH-user-manual.pdf"],
      ["Roku support: check your network connection", "https://support.roku.com/article/check-your-network-connection"],
      ["Hisense support site", "https://www.hisense-usa.com/support"]],
    faq: [["Where is the MAC address on a Hisense VIDAA TV?", "Open Settings › Network › Internet Connection › Network Information. On some versions, Network is inside a menu called Connection."],
      ["Can I find the MAC address of my Hisense TV without the remote?", "Yes, if the TV has already been connected to your network. Open the app or web page of your router and look for the TV in the list of connected devices."]]
  }
};
