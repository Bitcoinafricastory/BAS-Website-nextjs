# The droplet

One DigitalOcean droplet (Ubuntu 24.04, 1 GB) runs both sites:

| Site | Address | Port | Code |
| --- | --- | --- | --- |
| website | www.bitcoinafricastory.com | 3000 | this repository |
| studio | studio.bitcoinafricastory.com | 3001 | BAS-Studio |

nginx answers visitors and keeps resized photos on disk. Each site has its own user, so one can't read the other's settings.

## How a change goes live

Push to `main`. GitHub builds it, tests it on a machine set up by these same scripts, and publishes it under the `droplet` release. The droplet looks every two minutes, installs a new build, and goes back to the previous one if it doesn't start. Nothing is built on the droplet, which is too small for that. GitHub holds no key to the server.

## Setting up a new droplet

Create it with an SSH key. Then, as root:

```bash
git clone --depth 1 https://github.com/Bitcoinafricastory/BAS-Website-nextjs /opt/bas-setup
bash /opt/bas-setup/droplet/setup.sh
bas-settings website
bas-settings studio
```

Move the domain without downtime:

1. `bas-cert website dns` and add the records it shows at Namecheap.
2. Test the droplet before anyone sees it: `curl --resolve www.bitcoinafricastory.com:443:<droplet IP> https://www.bitcoinafricastory.com/`
3. At Namecheap, point `@` and `www` to the droplet with A records, and add one for `studio`.
4. Once they've spread (up to 30 minutes): `bas-cert website web` and `bas-cert studio web`. From then on the certificates renew by themselves.
5. Only then delete the old app.

## Day to day

| To | Run on the server |
| --- | --- |
| Change a private setting | `bas-settings website` or `bas-settings studio` |
| See if they're running | `systemctl status bas-website bas-studio` |
| Read the log | `journalctl -u bas-website -n 100` |
| Restart one | `systemctl restart bas-studio` |
| Look for a new build now | `bas-update` |
| Update these scripts | `git -C /opt/bas-setup pull && bash /opt/bas-setup/droplet/setup.sh` |

Private settings are in `/etc/bas/*.json` on the server and nowhere else. This repository is public: never put keys, passwords or the server's address in it.
