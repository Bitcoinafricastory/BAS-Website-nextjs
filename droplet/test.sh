#!/usr/bin/env bash
# Runs a build the way the droplet does and checks it, on a throwaway Linux
# machine (GitHub Actions). Never run this on the real server.
#   droplet/test.sh build.tar.gz <commit>
set -euo pipefail
[[ -n "${CI:-}" ]] || { echo "This is only for GitHub's test machines."; exit 1; }
BUILD="$(readlink -f "$1")"; SHA=$2
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST=www.bitcoinafricastory.com
fail() { echo "FAILED: $*"; sudo journalctl -u bas-website --no-pager -n 40; exit 1; }
# setup.sh puts HTTPS on port 8443 here; the addresses stay the real ones.
HERE_TLS=(--connect-to ::127.0.0.1:8443)
get() { curl -sk -m 30 "${HERE_TLS[@]}" "$@"; }
code() { get -o /dev/null -w '%{http_code}' "https://$HOST$1"; }

sudo BAS_CI=1 "$HERE/setup.sh"
printf 'owner@example.com\n\n%s\n' test-key-12345 | sudo bas-settings website
sudo bas-update website --file "$BUILD" --sha "$SHA"

for p in / /news /education /events /directory /podcast /about /donate /faq /sitemap.xml /rss.xml /robots.txt; do
  [[ "$(code "$p")" == 200 ]] || fail "$p answered $(code "$p")"
done
[[ "$(get "https://$HOST/indexnow-key.txt")" == test-key-12345 ]] || fail "settings weren't read"
home="$(get "https://$HOST/")"
[[ "$home" != *localhost* ]] || fail "the home page mentions localhost"

img='/img?url=%2Fassets%2Fbas-logo.webp&w=256'
[[ "$(get -o /dev/null -w '%{http_code} %{content_type}' "https://$HOST$img")" == "200 image/webp" ]] || fail "the logo doesn't load"
headers="$(get -o /dev/null -D - "https://$HOST$img")"
grep -qi '^x-cache: HIT' <<< "$headers" || fail "photos aren't kept in the cache"

# A burst of uncached photos and pages, like a busy moment.
get "https://$HOST/news" > /tmp/news.html
grep -oE '/(img\?url=|news/[^"/ ]+/)[^" ]+w=[0-9]+' /tmp/news.html | sed 's/&amp;/\&/g' | sort -u | shuf -n 150 --random-source=<(yes) > /tmp/urls
echo "$(wc -l < /tmp/urls) photos in the burst"
sed "s#^#https://$HOST#" /tmp/urls | xargs -P 10 -I{} curl -sk -m 60 "${HERE_TLS[@]}" -o /dev/null -w '%{http_code}\n' '{}' | sort | uniq -c
[[ "$(code /)" == 200 ]] || fail "the site didn't survive the burst"
[[ "$(systemctl show -p NRestarts --value bas-website)" == 0 ]] || fail "the site restarted during the burst"
echo "Most memory used: $(( $(systemctl show -p MemoryPeak --value bas-website) / 1048576 )) MB"

[[ "$(curl -s -m 10 -o /dev/null -w '%{http_code} %{redirect_url}' -H "Host: $HOST" http://127.0.0.1/news)" == "301 https://$HOST/news" ]] || fail "http doesn't go to https"
[[ "$(curl -sk -m 10 "${HERE_TLS[@]}" -o /dev/null -w '%{http_code} %{redirect_url}' https://bitcoinafricastory.com/news)" == "308 https://$HOST/news" ]] || fail "the address without www doesn't go to www"
[[ "$(curl -sk -m 10 "${HERE_TLS[@]}" -o /dev/null -w '%{http_code}' https://studio.bitcoinafricastory.com/)" == 502 ]] || fail "the studio address isn't set up"
curl -sk -m 10 https://127.0.0.1:8443/ -o /dev/null && fail "answers to unknown names"

# A broken build must be refused, with the working one put back.
mkdir -p /tmp/broken/.next && echo 'process.exit(1)' > /tmp/broken/server.js && tar -czf /tmp/broken.tar.gz -C /tmp/broken .
sudo bas-update website --file /tmp/broken.tar.gz --sha 0000000000000000000000000000000000000000 && fail "a broken build was accepted"
[[ "$(basename "$(readlink -f /opt/bas/website/current)")" == "$SHA" && "$(code /)" == 200 ]] || fail "didn't go back to the working build"
echo "All checks passed."
