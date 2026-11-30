# Docs

Working context for the Baunfire V2 rebuild. Read these before touching Webflow or the repo.

Production (live since Dec 1 2026): https://baunfire.com. Staging: https://baunfire.webflow.io (the V2 site, was baunfirev2.webflow.io). Old site (reference only): Previous Webflow site `69a5854a350b449976bf97ac` (reference for motion and behavior; it no longer owns baunfire.webflow.io, the V2 site took that subdomain at launch). Figma: `NztXxlg0nfuJ3PM5Y8OE0F`.

| File | What it holds |
|---|---|
| `where-things-live.md` | Where each kind of value goes (Toolkit, Global Styles, Style panel, repo) and where to look to change it |
| `rebuild-plan.md` | Goal, sources, step order, current status |
| `design-tokens.md` | Figma tokens and how they map to the V2 Webflow variables |
| `components.md` | Structure, props, states and motion of the shared components (Header, ...) |
| `old-site-audit.md` | How the previous build is structured and what to keep; `old-site/` holds its index.js and style.css |
| `decisions.md` | Decisions made and questions still open |
| `skills/` | Claude skills for this project (`baunfire-section-build`) and how to install them |

Update the relevant file whenever a step finishes or a decision is made.
