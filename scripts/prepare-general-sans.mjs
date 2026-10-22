import { mkdir, writeFile } from "node:fs/promises";
await mkdir("fonts", { recursive: true });
const css = await (
  await fetch(
    "https://api.fontshare.com/v2/css?f[]=general-sans@400,500,700&display=swap",
  )
).text();
for (const block of css.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
  const weight = block[1].match(/font-weight:\s*(\d+)/)?.[1];
  const url = block[1].match(/url\('([^']+\.woff2)'\)/)?.[1];
  if (!weight || !url) throw new Error("Font source missing.");
  const response = await fetch(url.startsWith("//") ? "https:" + url : url);
  if (!response.ok) throw new Error("Font download failed.");
  await writeFile(
    `fonts/general-sans-${weight}.woff2`,
    Buffer.from(await response.arrayBuffer()),
  );
}
await writeFile(
  "fonts/GENERAL-SANS-LICENSE.md",
  "# General Sans\n\nBy Indian Type Foundry, provided by Fontshare. Self-hosted webfont files for this website.\n\nSource: https://www.fontshare.com/fonts/general-sans\nLicense: https://www.fontshare.com/licenses/itf-free-font-license\n\nDo not sell these font files separately or present them as your own typeface.\n",
);
console.log("General Sans downloaded at 400, 500 and 700.");
