# NEXUS

**Personal Network Management Platform** — a lightweight, local-first dashboard for managing personal network inventory and observing connectivity.

## Current status: Preview 0.1.0

This repository currently contains the static dashboard foundation:
- Responsive Persian RTL interface
- Local server registry (browser localStorage)
- Local activity log
- No account or backend required
- No real connectivity checks or VPN client functionality yet

## Run locally

Open `index.html` in a modern browser, or use the VS Code Live Server extension if installed.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. Wait for GitHub Pages to publish the site.

## Privacy and security

- This is a local preview, not a VPN service.
- Server entries are stored in the current browser's localStorage.
- Do not enter passwords, private keys, access tokens, or confidential connection profiles.
- Do not commit credentials or private configuration files to this public repository.
- The dashboard does not claim a server is online; live monitoring requires a separately designed, trusted data source.

## Project structure

- `index.html` — dashboard structure
- `style.css` — responsive visual design
- `script.js` — local interactions and storage

## Roadmap

1. Dashboard foundation
2. Server inventory and local preferences
3. Safe monitoring design and data-source review
4. Windows and Android companion workflow research
5. Documentation, testing, and accessibility improvements

NEXUS is a personal learning project. Use network services only where you have authorization.
