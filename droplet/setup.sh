#!/usr/bin/env bash
# Sets up a new Ubuntu 24.04 droplet (1 GB is enough) for the BAS website and
# BAS Studio. Run as root. Safe to run again: it updates the setup and keeps
# settings, certificates and builds.
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Run this as root."; exit 1; }
. /etc/os-release
[[ "$ID" == ubuntu ]] || { echo "This is for Ubuntu."; exit 1; }
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CI="${BAS_CI:-}" # set when GitHub tests this script on a throwaway machine
export DEBIAN_FRONTEND=noninteractive
step() { printf '\n== %s\n' "$*"; }

if [[ -z "$CI" && ! -s /root/.ssh/authorized_keys ]]; then
  echo "This server has no SSH key yet. Add one first, so you can't be locked out."
  exit 1
fi

step "Installing programs"
apt-get update -q
apt-get install -yq --no-install-recommends ca-certificates curl gnupg nginx certbot openssl ufw unattended-upgrades
if ! node -v 2>/dev/null | grep -q '^v24\.' || [[ ! -x /usr/bin/node ]]; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
  echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update -q
  apt-get install -yq nodejs
fi

if [[ -z "$CI" ]]; then
  step "Adding 2 GB of spare memory on disk"
  if ! swapon --show | grep -q /swapfile; then
    [[ -f /swapfile ]] || { fallocate -l 2G /swapfile; chmod 600 /swapfile; mkswap /swapfile; }
    swapon /swapfile
    grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  echo 'vm.swappiness=10' > /etc/sysctl.d/90-bas.conf
  sysctl -q --system

  step "Locking the doors"
  ufw allow OpenSSH >/dev/null
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
  ufw --force enable
  printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\n' > /etc/ssh/sshd_config.d/00-bas.conf
  sshd -t && systemctl try-reload-or-restart ssh

  # Security updates every day, restarting at 03:30 UTC when one needs it.
  cat > /etc/apt/apt.conf.d/52-bas <<'APT'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
Unattended-Upgrade::Origins-Pattern:: "origin=. nodistro,label=. nodistro";
Unattended-Upgrade::Origins-Pattern:: "site=deb.nodesource.com";
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "03:30";
APT
  mkdir -p /etc/systemd/journald.conf.d
  printf '[Journal]\nSystemMaxUse=200M\n' > /etc/systemd/journald.conf.d/bas.conf
  systemctl restart systemd-journald
fi

step "Preparing the two sites"
install -d -m 755 /opt/bas /opt/bas/bin /etc/bas /etc/bas/tls /var/www/acme /var/cache/nginx
install -m 755 "$HERE/run.cjs" /opt/bas/bin/run.cjs
install -m 755 "$HERE/bas-update" /usr/local/bin/bas-update
install -m 755 "$HERE/bas-cert" /usr/local/bin/bas-cert
install -m 755 "$HERE/bas-settings.cjs" /usr/local/bin/bas-settings
site() { # name port heap_mb max_mb extra
  local name=$1 port=$2 heap=$3 max=$4 extra=$5
  id "bas-$name" &>/dev/null || useradd --system --no-create-home --shell /usr/sbin/nologin "bas-$name"
  install -d -m 755 "/opt/bas/$name" "/opt/bas/$name/releases"
  if [[ ! -e "/etc/bas/tls/$name/fullchain.pem" ]]; then
    # A stand-in until bas-cert gets the real certificate.
    install -d -m 700 "/etc/bas/tls/$name.temporary"
    openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=$name.temporary" \
      -keyout "/etc/bas/tls/$name.temporary/privkey.pem" -out "/etc/bas/tls/$name.temporary/fullchain.pem" 2>/dev/null
    ln -sfn "/etc/bas/tls/$name.temporary" "/etc/bas/tls/$name"
  fi
  cat > "/etc/systemd/system/bas-$name.service" <<UNIT
[Unit]
Description=BAS $name
After=network-online.target
Wants=network-online.target
ConditionPathExists=/opt/bas/$name/current/server.js
StartLimitIntervalSec=0

[Service]
User=bas-$name
WorkingDirectory=/opt/bas/$name/current
Environment=NODE_ENV=production HOSTNAME=127.0.0.1 PORT=$port $extra
ExecStart=/usr/bin/node --max-old-space-size=$heap /opt/bas/bin/run.cjs $name
Restart=always
RestartSec=2
MemoryMax=${max}M
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/opt/bas/$name/releases
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
}
site website 3000 256 560 ""
site studio  3001 192 400 "STUDIO_HOSTED=1"

cat > /etc/systemd/system/bas-update.service <<'UNIT'
[Unit]
Description=Install new builds of the BAS sites
After=network-online.target
[Service]
Type=oneshot
ExecStart=/usr/local/bin/bas-update
UNIT
cat > /etc/systemd/system/bas-update.timer <<'UNIT'
[Unit]
Description=Look for new builds of the BAS sites
[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min
[Install]
WantedBy=timers.target
UNIT

step "Starting the web server"
rm -f /etc/nginx/sites-enabled/default
install -m 644 "$HERE/nginx.conf" /etc/nginx/conf.d/bas.conf
nginx -t
if [[ -n "$CI" ]]; then
  # Some of GitHub's machines already use port 443 for their own network program.
  sed -i -E 's/^( *listen (\[::\]:)?)443 /\18443 /' /etc/nginx/conf.d/bas.conf
  nginx -t
fi
systemctl daemon-reload
systemctl enable -q nginx bas-website bas-studio
systemctl restart nginx
if [[ -z "$CI" ]]; then
  systemctl enable -q --now bas-update.timer
  step "Installing the newest builds"
  bas-update || true
fi

step "Done"
for s in website studio; do
  if [[ -L "/opt/bas/$s/current" ]]; then echo "$s: $(systemctl is-active "bas-$s")"; else echo "$s: waiting for its first build"; fi
  [[ -f "/etc/bas/$s.json" ]] || echo "  Next: bas-settings $s"
done
