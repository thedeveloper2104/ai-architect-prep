# Running OpenCode on Raspberry Pi 5 — Always-On Host

Turn a Pi 5 into a private OpenCode server so you can continue this chat and build
the study material from **any device, anywhere** (phone, laptop, tablet).

> OpenCode v2 (current). Works on Raspberry Pi OS **64-bit**.

---

## Why a Pi 5

- **ARM64 supported** — official `linux-arm64` build.
- **Always-on** — chat and agent stay alive even when your laptop sleeps.
- **Cheap & quiet** — ~1–4W idle.
- **Anywhere access** — `opencode pair --remote` + the official mobile app.

---

## Requirements

- Raspberry Pi 5 (4 GB+ recommended)
- **64-bit** Raspberry Pi OS (Bookworm or newer)
- USB SSD (recommended) or a good A2 microSD card
- Official **27 W USB-C** PSU + **active cooler / heatsink** (Pi 5 throttles without)
- Internet connection
- GitHub account (for the study repo) + Vercel account (already have)

---

## 1. Flash the OS (64-bit)

1. Download **Raspberry Pi Imager**.
2. OS: **Raspberry Pi OS (64-bit)**.
3. Gear icon → enable **SSH**, set username/password, set hostname (e.g. `opencode-pi`).
4. Write, boot, then SSH in:

```bash
ssh <user>@opencode-pi.local
```

---

## 2. Install OpenCode

```bash
sudo apt update && sudo apt full-upgrade -y

curl -fsSL https://opencode.ai/v2/install | bash
source ~/.bashrc          # or ~/.zshrc
opencode --version
```

Alternative (needs Node.js 18+):

```bash
npm install -g @opencode/cli
```

---

## 3. Configure model / provider

OpenCode includes **free models** (Big Pickle, DeepSeek V4.1 Flash Free) — no account
needed, so you can test immediately.

To add your own provider/key:

```bash
opencode providers        # list / manage providers
opencode auth login       # interactive login
```

Or set an environment variable for a keyless provider, e.g.:

```bash
opencode service set env ANTHROPIC_API_KEY "sk-..."
```

---

## 4. Clone the study repo

```bash
mkdir -p ~/projects && cd ~/projects
git clone https://github.com/<your-username>/ai-architect-prep.git
cd ai-architect-prep
```

Set git identity and push access:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
# SSH key (recommended):
ssh-keygen -t ed25519 -C "pi-opencode"
cat ~/.ssh/id_ed25519.pub     # add this to GitHub → Settings → SSH keys
# or use a fine-grained Personal Access Token over HTTPS
```

---

## 5. Start the server & expose it from anywhere

### Option A — Quick: `pair --remote` (recommended to try first)

```bash
cd ~/projects/ai-architect-prep
opencode pair --remote
```

- First run asks permission to expose your server to the internet. Traffic is
  **end-to-end encrypted** and access requires your server password. Accept it.
- It prints a **link + QR code** (valid once, expires in 5 minutes).
- On your phone: install the **OpenCode mobile app**
  ([App Store](https://apps.apple.com/us/app/opencode/id6788226734) /
  [Google Play](https://play.google.com/store/apps/details?id=ai.opencode.mobilecode)),
  then **scan the QR** or paste the link into its server address field.
- Sessions last 30 days. Changing the server password signs everyone out.

Non-interactive (e.g. scripted):

```bash
opencode pair --remote --yes
```

> Caveat: pairing is tied to the running background service. After a Pi reboot you
> may need to re-run `opencode pair --remote`. For reboot-proof access, use Option B.

### Option B — Robust & reboot-proof: Tailscale + systemd

**Tailscale** gives you a private mesh — no public exposure, no port-forwarding.

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up --ssh
tailscale ip -4                 # note this IP, e.g. 100.x.y.z
```

Create `/etc/systemd/system/opencode.service`:

```ini
[Unit]
Description=OpenCode server
After=network-online.target tailscaled.service
Wants=network-online.target

[Service]
User=pi
Environment=OPENCODE_PASSWORD=CHANGE_ME_TO_A_LONG_SECRET
WorkingDirectory=/home/pi/projects/ai-architect-prep
ExecStart=/home/pi/.opencode/bin/opencode serve --hostname 100.x.y.z --port 4096
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Replace `pi`, `100.x.y.z`, and the password. Then:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now opencode
sudo systemctl status opencode
```

Test from your phone/laptop (same Tailscale account):

```
http://100.x.y.z:4096
```

Or attach a TUI from another machine:

```bash
opencode attach http://100.x.y.z:4096
```

> Bind to the **Tailscale IP**, not `0.0.0.0`, so the port is not exposed to your
> local LAN. Tailscale traffic is encrypted and device-to-device.

---

## 6. Keep it always-on (hardware & reliability)

| Tip | Why |
|---|---|
| **Active cooler / heatsink** | Pi 5 throttles hard when hot |
| **Official 27 W PSU** | Undervoltage causes crashes (check `vcgencmd get_throttled`) |
| **USB SSD** | Faster DB + session storage than microSD |
| **Security updates** | `sudo apt install unattended-upgrades` |
| **Static/Tailscale IP** | Stable connection URL |
| **Monitor temperature** | `watch -n1 vcgencmd measure_temp` |

Check health:

```bash
sudo systemctl status opencode
opencode service status        # if using the managed service
curl -u opencode:CHANGE_ME http://127.0.0.1:4096/api/info
```

---

## 7. Migrate this chat (optional)

Your current session lives on the Windows machine. To carry it over:

```powershell
# On Windows
opencode export $env:OPENCODE_SESSION_ID > session.json
```

Copy `session.json` to the Pi, then:

```bash
# On Pi
opencode import session.json
```

If the formats don't match between versions, simply start a fresh session on the Pi —
the study site and repo carry all the material anyway.

---

## 8. Build study material from anywhere

Now that the server is on the Pi:

1. Open the connected session on your **phone** (mobile app / web UI).
2. Ask: *"Week 2 content add karo site mein, phir commit aur push karo."*
3. The agent edits `index.html`, commits, pushes → **Vercel auto-deploys**.
4. Refresh the live site.

You can also edit directly on GitHub (mobile/web) for small text changes.

---

## 9. Update OpenCode

```bash
opencode upgrade
# then restart if needed
sudo systemctl restart opencode
```

---

## Security checklist

- [ ] Strong `OPENCODE_PASSWORD` (never commit it)
- [ ] Tailscale ACLs / private account only
- [ ] Don't bind to `0.0.0.0` without auth on an untrusted network
- [ ] Fine-grained GitHub PAT or SSH key, read/write only what's needed
- [ ] `opencode export --sanitize` if you ever share a transcript
