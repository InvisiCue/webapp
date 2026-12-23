#!/bin/bash
# Puts the website live with accounts and payments. Visitors still see "Join the waitlist".
# Run on your Mac:  npm run go-live
# Never prints a key. Reads .env.local, and copies the Vercel settings to your clipboard.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE="https://invisicue.com"
say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
stop() { printf '\n\033[31mStopped: %s\033[0m\n' "$1"; exit 1; }
rm -f _t

[ -f .env.local ] || stop ".env.local is missing."
grep -qE '^STRIPE_SECRET_KEY=(sk|rk)_live_' .env.local || stop "STRIPE_SECRET_KEY in .env.local is not a live key."

say "1/5  Checking sign-in"
CHECK="$(node scripts/check-env.mjs || true)"
SIGNIN="$(printf '%s\n' "$CHECK" | sed -n '/^Sign-in:/,/^$/p')"
printf '%s\n' "$SIGNIN"
[ -n "$SIGNIN" ] || stop "the three Supabase values in .env.local are not all filled in."
if printf '%s\n' "$SIGNIN" | grep '✗' | grep -vq '✗ Google\|✗ Your /admin'; then stop "fix the ✗ line above, then run this again."; fi
if printf '%s\n' "$SIGNIN" | grep -q '✗ Google'; then echo "(Google can wait. Email and password will work without it.)"; fi

say "2/5  Setting up Stripe (live): prices, billing page and webhook"
if ! OUT="$(node scripts/setup-stripe.mjs --live --webhook "$SITE" 2>&1)"; then
  printf '%s\n' "$OUT" | grep -iE 'error|permission|message' | sed -E 's/(sk|rk)_live_[A-Za-z0-9*]+/<key>/g' | head -5
  stop "Stripe refused. A restricted key needs Write access to: Products, Prices, Customers, Checkout Sessions, Subscriptions, Setup Intents, Payment Methods, Customer portal, Webhook Endpoints."
fi
printf '%s\n' "$OUT" | grep '^✓' || true
WH="$(printf '%s\n' "$OUT" | grep -oE 'whsec_[A-Za-z0-9]+' | head -1 || true)"
if [ -z "$WH" ]; then
  echo "The webhook already existed. In Stripe: Developers > Webhooks > invisicue.com > Signing secret > Reveal."
  printf 'Paste it here (it stays hidden), then press Enter: '
  read -rs WH; echo
fi
case "$WH" in whsec_*) ;; *) stop "that doesn't look like a webhook secret (it starts with whsec_)." ;; esac
val() { printf '%s\n' "$OUT" | sed -nE "s/^ *$1=(.+)$/\1/p" | head -1; }

say "3/5  Copying the settings for Vercel"
VERCEL="$(
  grep -E '^[A-Z0-9_]+=.+' .env.local \
    | grep -vE '^(NEXT_PUBLIC_SITE_URL|NEXT_PUBLIC_LAUNCH_MODE|STRIPE_WEBHOOK_SECRET|STRIPE_PRICE_PRO_MONTHLY|STRIPE_PRICE_PRO_YEARLY|STRIPE_PORTAL_CONFIGURATION)='
  echo "NEXT_PUBLIC_SITE_URL=$SITE"
  echo "NEXT_PUBLIC_LAUNCH_MODE=waitlist"
  echo "STRIPE_WEBHOOK_SECRET=$WH"
  for k in STRIPE_PRICE_PRO_MONTHLY STRIPE_PRICE_PRO_YEARLY STRIPE_PORTAL_CONFIGURATION; do echo "$k=$(val $k)"; done
)"
printf '%s\n' "$VERCEL" | pbcopy
printf '%s\n' "$VERCEL" | sed -E 's/=.*//; s/^/  ✓ /'
cat <<TXT

They are on your clipboard. In the Vercel page that opens:
  1. Open your InvisiCue project > Settings > Environment Variables
  2. Choose Production, click the first Name box, press Cmd+V, then Save
     (if a name already exists, delete the old one first)
TXT
open "https://vercel.com/dashboard" || true
printf '\nPress Enter once you have saved them in Vercel... '
read -r _
pbcopy </dev/null

say "4/5  Supabase address"
echo "In Supabase > Authentication > URL Configuration, set:"
echo "  Site URL:       $SITE"
echo "  Redirect URLs:  $SITE/auth/callback**   and   http://localhost:3000/auth/callback**"
printf 'Press Enter when done... '
read -r _

say "5/5  Publishing"
git add -A
if git diff --cached | grep -qE '^\+.*((sk|rk)_live_[A-Za-z0-9]{20,}|whsec_[A-Za-z0-9]{20,}|sb_secret_[A-Za-z0-9_-]{15,})'; then
  git reset -q; stop "a secret key was about to be published. Nothing was pushed."
fi
git diff --cached --quiet || git commit -qm "Accounts, free session, blog, new login"
git push

say "Done. Vercel is building it now (about 2 minutes)."
echo "Then test: $SITE/login  >  create an account  >  Save a card and unlock (\$0)."
