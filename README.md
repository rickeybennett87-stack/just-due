# Just Due · New York launch edition

A buildless website with five pages. Open `index.html` to browse the static pages. For reliable workspace storage across pages and in-browser SHA-256, serve the directory over loopback or HTTPS. No build step or external libraries are required.

From this directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in Chrome. Use the same browser profile, hostname and port each session to access the same local records. Switching origins does not move stored data. Export a JSON backup from the old workspace and restore it in the new workspace to transfer records. Restore replaces current workspaces after confirmation. Document worksheets have a separate text download.

## What works locally

- Separate agreement and dispute intake paths, with user-reported case status and chronology.
- An arithmetic ledger with scope changes, payments, deposits, refunds and informational claims or estimates.
- Local SHA-256 evidence indexing with source notes and capture timestamps. Keep the originals separately. Hashes are fingerprints and do not establish authenticity or chain of custody.
- Demand and chronology worksheets, a draft case summary, and workspace JSON export and restore.
- Free official New York resource links, including geographic distinctions for small claims. The site does not determine eligibility, recommend a court automatically, send a demand or file anything.
- Planned ad-free workspace pricing of $3.99 monthly after a free first month, or $33.49 annually with no trial.

## Deployment and scope

This is a local preview using browser storage without application-level encryption. Use fictional records. New York is the only active jurisdiction in the launch brief. Other jurisdictions are shown as expansion placeholders.

OAuth, Cloudflare, encrypted sync, billing, Meta Ads, Google Ads and AdSense are unconfigured. Backend acceptance tests from the spec for account recovery, separate-user access, invitations, revocation, audit history and original-file preservation are outside what this browser-local implementation supports. AI analysis, reminders, court verification and the reviewed rule engine are pending. Links and worksheets support independent verification with the appropriate official source.

## Verified in Chrome

Navigation, the 390-pixel mobile layout, static pages with JavaScript disabled, agreement and dispute submissions, contested chronology, payment/refund/change arithmetic, SHA-256 against a known file, persistence across navigation and reload, case summary and JSON downloads, JSON restore, and worksheet persistence and text export. Tests used a disposable local profile and fictional inputs.
