/**
 * YOUR SWITCH FOR DESKTOP APP UPDATES.
 * Installed apps read this before they touch an update. Edit, commit and push to change what happens.
 *
 * version     The newest version people may get. Publishing on GitHub alone changes nothing for users.
 * mode        "auto"       download in the background, install when the computer is idle or the app quits
 *             "scheduled"  same as auto, but nothing happens before releaseAt
 *             "manual"     only people who press "Check for updates" get it. Also use this to pause a bad release
 * releaseAt   Only for "scheduled". Example: "2027-01-05T09:00:00+05:30"
 * minVersion  Anyone older is told the update is required. Use for security fixes or when the API changes
 * notes       What changed, in plain words. Shown in the app
 */
export type DesktopRelease = {
  version: string;
  mode: "auto" | "scheduled" | "manual";
  releaseAt: string | null;
  minVersion: string;
  notes: string[];
};

export const desktopRelease: DesktopRelease = {
  version: "0.1.0",
  mode: "auto",
  releaseAt: null,
  minVersion: "0.1.0",
  notes: ["First release"],
};
