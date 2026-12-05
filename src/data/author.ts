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
  x: { handle: "takeru_invest", url: "https://x.com/takeru_invest" },
  youtube: [
    { name: "Jogift", url: null as string | null },
    { name: "【切り抜き】マネーハック速報", url: null as string | null },
  ],
  contact: {
    label: "X（旧Twitter）のDM",
    url: "https://x.com/messages/compose?recipient_id=1804742262758510592",
  },
  bioIsPlaceholder: true,
  bio: [
    "プロフィール準備中です。運営者の経歴や実績は、確認できた内容だけを、準備ができ次第ここに掲載します。",
  ],
} as const;

export const PLACEHOLDER_LABEL = "プロフィール準備中";

/** URLs usable as JSON-LD `sameAs` (only verified ones). */
export function authorSameAs(): string[] {
  const urls: string[] = [AUTHOR_PROFILE.x.url];
  for (const ch of AUTHOR_PROFILE.youtube) if (ch.url) urls.push(ch.url);
  return urls;
}
