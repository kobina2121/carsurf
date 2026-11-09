// Generates the logo files and PWA icons from one vector mark.  npm run icons
//
// The mark: a blue "C" with a car driving out of its opening and a road below
// (vector redraw of the CarSurf logo). Brand colors: blue #0A5BD9, navy #0B1C3D.
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const BLUE_LIGHT = "#1F6FF0";
const BLUE_DARK = "#0848B8";

/** The mark on a 512 grid, as SVG elements (no <svg> wrapper). `id` keeps defs unique. */
function markElements(id = "cs") {
  return `
  <defs>
    <linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BLUE_LIGHT}"/><stop offset="1" stop-color="${BLUE_DARK}"/>
    </linearGradient>
    <mask id="${id}-m">
      <rect width="512" height="512" fill="#fff"/>
      <path d="M118 262 A142 142 0 0 1 392 222 L392 262 Z" fill="#000"/>
      <path d="M300 262 L520 92 L520 262 Z" fill="#000"/>
      <path d="M330 300 L520 300 L520 470 Z" fill="#000"/>
      <path d="M30 266 L170 262 L170 271 L30 276 Z" fill="#000"/>
      <path d="M30 288 L490 280 L490 295 L30 303 Z" fill="#000"/>
      <path d="M150 452 L178 422 L192 428 L166 458 Z M206 394 L230 370 L244 376 L222 400 Z M256 346 L276 330 L288 336 L270 352 Z" fill="#000"/>
    </mask>
  </defs>
  <circle cx="256" cy="262" r="222" fill="url(#${id}-g)" mask="url(#${id}-m)"/>
  <path d="M150 268 C172 254 204 244 236 239 C266 224 296 216 330 216 C370 216 400 230 428 248 L462 254 C480 258 490 268 490 278 L490 280 L150 280 Z" fill="url(#${id}-g)"/>
  <path d="M252 241 C276 230 302 224 328 224 C352 224 374 231 394 244 Z" fill="#fff"/>
  <path d="M325 224 h8 v20 h-8 z" fill="url(#${id}-g)"/>
  <path d="M452 262 L476 266" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
}

/** Mark scaled about the centre (scale < 1 adds padding). */
function placed(scale, background) {
  const t = (1 - scale) * 256;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${background ?? ""}
  <g transform="translate(${t} ${t - 6 * scale}) scale(${scale})">${markElements()}</g>
</svg>`;
}

const white = (rx) => `<rect width="512" height="512" rx="${rx}" fill="#ffffff"/>`;

// Transparent mark: favicon and the site header.
const markSvg = placed(1);
// App icons: blue mark on white, like the logo.
const appIcon = placed(0.8, white(112));
// Maskable icons are cropped by the OS: full-bleed background, mark inside the safe zone.
const maskable = placed(0.66, white(0));
// Apple adds its own rounded corners; it needs an opaque square.
const apple = placed(0.78, white(0));

mkdirSync("public/icons", { recursive: true });
mkdirSync("public/brand", { recursive: true });
const png = (svg, size, out) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(out);

await Promise.all([
  png(appIcon, 192, "public/icons/icon-192.png"),
  png(appIcon, 512, "public/icons/icon-512.png"),
  png(maskable, 512, "public/icons/icon-maskable-512.png"),
  png(apple, 180, "src/app/apple-icon.png"),
]);
writeFileSync("src/app/icon.svg", markSvg.trim() + "\n");
writeFileSync("public/brand/carsurf-mark.svg", markSvg.trim() + "\n");
// iPhone launch screens for the installed app (iOS doesn't build them from the manifest).
// [CSS width, CSS height, pixel ratio]. Android builds its splash from the manifest.
const IPHONES = [
  [440, 956, 3], // 16 Pro Max
  [402, 874, 3], // 16 Pro
  [430, 932, 3], // 14/15 Pro Max, 15/16 Plus
  [393, 852, 3], // 14 Pro, 15, 15 Pro, 16
  [428, 926, 3], // 12/13 Pro Max, 14 Plus
  [390, 844, 3], // 12, 13, 14
  [414, 896, 3], // XS Max, 11 Pro Max
  [414, 896, 2], // XR, 11
  [375, 812, 3], // X, XS, 11 Pro, 12/13 mini
  [375, 667, 2], // SE, 8
];

mkdirSync("public/splash", { recursive: true });
const startupImages = [];
for (const [w, h, dpr] of IPHONES) {
  const W = w * dpr;
  const H = h * dpr;
  const size = Math.round(W * 0.34);
  const mark = await sharp(Buffer.from(markSvg)).resize(size, size).png().toBuffer();
  const file = `/splash/apple-splash-${W}x${H}.png`;
  await sharp({ create: { width: W, height: H, channels: 4, background: "#ffffff" } })
    .composite([{ input: mark, left: Math.round((W - size) / 2), top: Math.round((H - size) / 2) }])
    .png()
    .toFile(`public${file}`);
  startupImages.push({
    url: file,
    media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: portrait)`,
  });
}
writeFileSync("src/app/apple-splash.json", JSON.stringify(startupImages, null, 2) + "\n");

console.log("Logo, icons and iPhone launch screens written.");
