/**
 * Operator / author profile. This is the ONE place to edit the profile text.
 *
 * - `bio` is shown in the author box under every article and on /about/.
 * - While `bioIsPlaceholder` is true the box is marked 「プロフィール準備中」.
 *   When the real text is ready: replace `bio` (one string per paragraph),
 *   set `bioIsPlaceholder` to false, and push.
 * - YouTube channels: set `url` to the verified channel URL to turn the name into
 *   a link (and into a JSON-LD sameAs entry). `url: null` means "not verified yet".
 */
export const AUTHOR_PROFILE = {
  name: "たける｜ズボラパパのマネーハック術",
  shortName: "たける",
  role: "運営者・執筆者",
  avatar: "/images/author-avatar.jpg",
  x: { handle: "takeru_invest", url: "https://x.com/takeru_invest" },
  youtube: [
    { name: "【切り抜き】マネーハック速報", url: "https://www.youtube.com/channel/UCt2vbFXk_vCdMCfkoEmYzDw" },
  ],
  contact: {
    label: "X（旧Twitter）のDM",
    url: "https://x.com/messages/compose?recipient_id=1804742262758510592",
  },
  bioIsPlaceholder: false,
  bio: [
    "ズボラでも続く資産形成を発信するパパです。新NISAや日本株・米国株の長期・積立を中心に、手間をかけずに回す運用の仕組みや、AIで情報収集を時短するコツを発信しています。うまくいったことも失敗も正直に書きます。",
  ],
} as const;

export const PLACEHOLDER_LABEL = "プロフィール準備中";

/** URLs usable as JSON-LD `sameAs` (only verified ones). */
export function authorSameAs(): string[] {
  const urls: string[] = [AUTHOR_PROFILE.x.url];
  for (const ch of AUTHOR_PROFILE.youtube) if (ch.url) urls.push(ch.url);
  return urls;
}
