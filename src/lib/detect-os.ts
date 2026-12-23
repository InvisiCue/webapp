/** Works out the visitor's computer from browser hints. Kept free of React so it can be tested. */
export type Os = "mac" | "windows" | "linux" | "mobile" | "unknown";

export function detectOs(ua: string, maxTouchPoints = 0): Os {
  if (/iPhone|iPad|iPod|Android|Mobile/i.test(ua)) return "mobile";
  if (/Windows NT/i.test(ua)) return "windows";
  // iPads ask for desktop sites by claiming to be a Mac. Real Macs have no touch screen.
  if (/Macintosh|Mac OS X/i.test(ua)) return maxTouchPoints > 1 ? "mobile" : "mac";
  if (/Linux|X11/i.test(ua) && !/CrOS/i.test(ua)) return "linux";
  return "unknown";
}
