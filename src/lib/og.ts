import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { SITE_NAME, SITE_URL } from "./site";
import { AUTHOR_PROFILE } from "../data/author";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Noto Sans JP (OFL) comes from the npm package, so no binary font lives in the repo.
const FONT_DIR = path.join(process.cwd(), "node_modules/@expo-google-fonts/noto-sans-jp");
let fonts: { name: string; data: Buffer; weight: 400 | 700; style: "normal" }[] | undefined;
function loadFonts() {
  fonts ??= [
    { name: "Noto Sans JP", data: fs.readFileSync(path.join(FONT_DIR, "700Bold/NotoSansJP_700Bold.ttf")), weight: 700, style: "normal" },
    { name: "Noto Sans JP", data: fs.readFileSync(path.join(FONT_DIR, "400Regular/NotoSansJP_400Regular.ttf")), weight: 400, style: "normal" },
  ];
  return fonts;
}

const THEME = { bg: "#eaf4ee", accent: "#1f6f4a", dark: "#17543a", ink: "#1e2a25", muted: "#5d6b64", gold: "#e8a317" };

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown; [k: string]: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });

function titleSize(title: string): number {
  const n = [...title].length;
  if (n <= 22) return 76;
  if (n <= 38) return 64;
  if (n <= 58) return 54;
  return 46;
}

async function toPng(tree: Node, width = OG_WIDTH, height = OG_HEIGHT): Promise<Uint8Array> {
  const svg = await satori(tree as never, { width, height, fonts: loadFonts() });
  return new Uint8Array(new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng());
}

const host = new URL(SITE_URL).host;

function frame(content: Node[]): Node {
  return h("div", {
    width: OG_WIDTH, height: OG_HEIGHT, display: "flex", flexDirection: "column", justifyContent: "space-between",
    background: `linear-gradient(135deg, ${THEME.bg} 0%, #ffffff 100%)`, fontFamily: "Noto Sans JP", padding: "56px 72px", boxSizing: "border-box",
    borderLeft: `20px solid ${THEME.accent}`,
  }, content);
}

function siteBadge(): Node {
  return h("div", { display: "flex", alignItems: "center", gap: 16, width: 1036 }, [
    h("div", { display: "flex", width: 56, height: 56, borderRadius: 16, background: THEME.accent, color: "#fff", fontSize: 36, fontWeight: 700, alignItems: "center", justifyContent: "center" }, "¥"),
    h("div", { display: "flex", fontSize: 34, fontWeight: 700, color: THEME.dark }, SITE_NAME),
  ]);
}

function footerLine(): Node {
  return h("div", { display: "flex", width: 1036, justifyContent: "space-between", alignItems: "center", fontSize: 26, color: THEME.muted, fontWeight: 400 }, [
    h("div", { display: "flex" }, `執筆：${AUTHOR_PROFILE.name}`),
    h("div", { display: "flex" }, host),
  ]);
}

export function renderArticleOg(title: string, categoryLabel?: string) {
  return toPng(frame([
    siteBadge(),
    h("div", { display: "flex", flexDirection: "column", gap: 20, width: 1036 }, [
      categoryLabel ? h("div", { display: "flex", alignSelf: "flex-start", fontSize: 26, fontWeight: 700, color: THEME.dark, background: "#d6ebde", padding: "4px 20px", borderRadius: 999 }, categoryLabel) : h("div", { display: "flex" }, ""),
      { type: "div", props: { style: { display: "block", fontSize: titleSize(title), fontWeight: 700, color: THEME.ink, lineHeight: 1.35, lineClamp: 4 }, children: title } },
    ]),
    footerLine(),
  ]));
}

export function renderDefaultOg(tagline: string) {
  return toPng(frame([
    siteBadge(),
    h("div", { display: "flex", flexDirection: "column", gap: 24, width: 1036 }, [
      h("div", { display: "flex", fontSize: 84, fontWeight: 700, color: THEME.ink, lineHeight: 1.25 }, SITE_NAME),
      { type: "div", props: { style: { display: "block", fontSize: 38, fontWeight: 700, color: THEME.accent, lineHeight: 1.45, lineClamp: 3 }, children: tagline } },
    ]),
    footerLine(),
  ]));
}

/** Square logo for JSON-LD publisher.logo. */
export function renderLogo() {
  const size = 512;
  return toPng(h("div", {
    width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center",
    background: THEME.accent, color: "#fff", fontSize: 300, fontWeight: 700, fontFamily: "Noto Sans JP",
  }, "¥"), size, size);
}
