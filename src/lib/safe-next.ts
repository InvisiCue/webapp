/** Only allows redirects to a page on this site. Browsers read "\\" as "/", so it must be blocked too. */
export function safeNext(next: string | null | undefined, fallback = "/account") {
  return next && /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : fallback;
}
