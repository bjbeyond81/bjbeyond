/**
 * Editorial address, stored only as a XOR+hex string so the plaintext never
 * appears in HTML, JSON-LD, or the React flight payload. EmailLink decodes
 * it after mount (same idea as Cloudflare's email obfuscation on /contact/,
 * which rewrites visible mailto: but not JSON-LD or the flight payload).
 * Until then the href is /contact/, so the link still works without JavaScript.
 *
 * Do not add the plaintext address to any file that ships to the browser.
 */
export const EMAIL_CODE = '5a183005383f2335343e1a2e2f2e3b373b333674393537';
export const EMAIL_FALLBACK = '/contact/';

export function decodeEmail(code: string): string {
  const key = Number.parseInt(code.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < code.length; i += 2) {
    out += String.fromCharCode(Number.parseInt(code.slice(i, i + 2), 16) ^ key);
  }
  return out;
}
