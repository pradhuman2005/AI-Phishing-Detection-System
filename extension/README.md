# Email Safety Checker — Chrome Extension (Manifest V3)

Displays inline phishing risk badges inside Gmail (`https://mail.google.com`) and opens a detailed security report panel backed by the n8n phishing detection webhook.

## Setup (Developer Mode)
1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this `extension/` folder.
4. Open the extension's **Options** page (`Options.html`) and set:
   - **n8n Webhook URL** (e.g., `http://localhost:5678/webhook/email-safety`)
   - **Webhook Bearer Token** (optional)
5. Open Gmail and inspect any email thread to view its risk badge and full breakdown panel.

## Files
- `manifest.json` — Manifest V3 metadata, icons, permissions, and content script config.
- `background.js` — Service worker handling cross-origin webhook requests.
- `content.js` — Gmail DOM observer injecting risk badges and report drawer.
- `styles.css` — Light/dark-mode styles for risk badges and the report panel.
- `Options.html` & `Options.js` — Extension settings page (origin permission + sync storage).
- `icons/` — Extension toolbar icons (`16px`, `48px`, `128px`).
