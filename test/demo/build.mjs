// Builds the published demo of ha-proxmox-card: the page (shell.html + the test page's fictional data
// + the MDI icons the card uses, embedded since a published page cannot fetch them) and a copy of the card.
// Usage: node test/demo/build.mjs   (writes test/demo/out/, ignored by git; publish that folder)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const out = join(repo, "test/demo/out");
mkdirSync(out, { recursive: true });
const card = readFileSync(join(repo, "dist/proxmox-card.js"), "utf8");
const test = readFileSync(join(repo, "test/index.html"), "utf8");
const version = card.match(/const VERSION = "([^"]+)"/)[1];

// 1. every MDI icon the card can draw, embedded (a published page cannot fetch from a CDN)
const names = [...new Set([...card.matchAll(/mdi:([a-z0-9-]+)/g)].map((m) => m[1]).filter(Boolean))].concat(["router-wireless", "docker", "home-assistant"]);
const icons = {};
await Promise.all(names.map(async (n) => {
  const r = await fetch(`https://cdn.jsdelivr.net/npm/@mdi/svg@7.4.47/svg/${n}.svg`);
  if (!r.ok) { console.warn("missing icon", n); return; }
  const d = (await r.text()).match(/ d="([^"]+)"/)?.[1];
  if (d) icons[n] = d;
}));

// 2. the fictional installation of the test page, as a function of (lang, calm)
const a = test.indexOf("  const states = {}, entities = {}, devices = {};");
const b = test.indexOf('  document.addEventListener("hass-more-info"');
if (a < 0 || b < 0) throw new Error("mock data not found in test/index.html");
const mock = test.slice(a, b).replace("window.__hass = {", "return {");

const page = readFileSync(new URL("./shell.html", import.meta.url), "utf8")
  .replace("/*ICONS*/", JSON.stringify(icons))
  .replace("/*MOCK*/", mock)
  .replaceAll("{{VERSION}}", version);
writeFileSync(join(out, "index.html"), page);
copyFileSync(join(repo, "dist/proxmox-card.js"), join(out, "proxmox-card.js"));
console.log(`demo ${version}: ${Object.keys(icons).length} icons, ${page.length} bytes`);
