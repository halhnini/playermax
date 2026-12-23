// Fingerprint of a page's visible main text, without the injected dates, offer box and markup.
import { createHash } from "node:crypto";
export const textHash = html => {
  const s = html.replace(/\r/g, "").replace(/<!--i18n-->[\s\S]*?<!--\/i18n-->/g, "");
  const main = (s.match(/<main[\s\S]*<\/main>/) || [s])[0].replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, "");
  return createHash("sha1").update(main.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).digest("hex").slice(0, 12);
};
