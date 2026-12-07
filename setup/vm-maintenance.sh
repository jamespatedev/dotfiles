#!/usr/bin/env bash
# Weekly upkeep for the Linux VM (run once with sudo; safe to rerun):
#   - Rex updates install automatically with Ubuntu's own (unattended-upgrades, daily).
#   - Sunday 04:00: reboot, only when an update asked for it (/var/run/reboot-required). Rex comes back on its own
#     (rex.socket / rex.service, enabled by home/run_onchange_after_rex-startup.sh) and Rexume reopens the Claude
#     sessions.
# Restarting just Rex when only Rex changed is the user timer rex-refresh (home/dot_config/systemd/user/).
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "run with sudo"; exit 1; }

cat >/etc/apt/apt.conf.d/52rex-unattended <<'EOF'
// Rex (pkgs.superlogical.com) updates like the system's own.
Unattended-Upgrade::Origins-Pattern { "origin=Superlogical,label=Rex"; };
EOF

cat >/etc/systemd/system/weekly-reboot.service <<'EOF'
[Unit]
Description=Reboot if an update needs it

[Service]
Type=oneshot
ExecStart=/bin/sh -c '[ -f /var/run/reboot-required ] && /bin/systemctl reboot || true'
EOF

cat >/etc/systemd/system/weekly-reboot.timer <<'EOF'
[Unit]
Description=Sunday 04:00: reboot if an update needs it

[Timer]
OnCalendar=Sun *-*-* 04:00
Persistent=false

[Install]
WantedBy=timers.target
EOF

systemctl daemon-reload
systemctl enable --now weekly-reboot.timer
unattended-upgrade --dry-run 2>&1 | grep -i "allowed origins" || true
echo "Done: Rex in unattended-upgrades; reboot-if-needed Sundays 04:00 ($(systemctl list-timers weekly-reboot.timer --no-legend | awk '{print $1, $2, $3}'))"
