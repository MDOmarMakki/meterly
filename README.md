<p align="center"><img src="assets/logo.svg" alt="Meterly logo" width="112" height="112"></p>

# Meterly

### A simple meter for every AI tool.

<p align="center"><strong>Landing page:</strong> <a href="https://meterly-ai.pages.dev">meterly-ai.pages.dev</a> &nbsp;|&nbsp; <strong>Download:</strong> <a href="https://github.com/MDOmarMakki/meterly/releases/download/v0.1.0/meterly-v0.1.0.zip">meterly-v0.1.0.zip</a></p>

A free, local-first dashboard to track how you use ChatGPT, Gemini, Perplexity, Claude, Muse, DeepSeek and Grok, what each subscription costs, which AI gives real value, and which paid plan is quietly wasting money.

![Dashboard desktop](docs/screenshots/dashboard-desktop.png)

| Mobile | Providers |
| --- | --- |
| ![Dashboard mobile](docs/screenshots/dashboard-mobile.png) | Track price, renewal, limit, uses, cost per use and waste alerts for every provider. |

## Features

- **Overview dashboard:** monthly spend, total uses, useful score, time saved, budget ring, next renewal, 14 day chart, provider share and task categories.
- **Provider cards:** ChatGPT, Gemini, Perplexity, Claude, Muse, DeepSeek and Grok with plan price, renewal date, limit percent, uses, cost per use, useful score and waste alerts.
- **Quick activity log:** provider, task type, project, minutes saved, useful rating from 1 to 5, optional cost and tokens, and source marked as Web approx or API exact.
- **Honest numbers:** website subscriptions do not give exact token data, so web entries are labeled approx. API entries can be exact when you enter real values.
- **Insights:** most useful AI, best value per useful result, waste warnings and simple recommendations based on your own data.
- **Local first:** data lives in your browser localStorage. No account, no server, no tracking by default.
- **Backup:** export and import JSON, export activity CSV, start fresh, load clearly labeled demo data, or clear all data with confirmation.
- **Optional encrypted sync, self-hosted:** no hosted sync endpoint is provided by default. Deploy the included Cloudflare Worker in your own separate Cloudflare account on a free workers.dev address with D1. No custom domain is needed. Data is encrypted in the browser with AES-GCM before sending, and the server stores ciphertext only.
- **Apple Clean design:** sky blue and white, frosted cards, readable font, desktop sidebar, mobile bottom navigation.

## Quick start

No build step and no dependencies.

```bash
git clone https://github.com/MDOmarMakki/meterly.git
cd meterly
python3 -m http.server 4173
```

Open http://localhost:4173 in your browser. You can also open `index.html` directly, but a local server is recommended so sync and file features behave like a real site.

The dashboard starts with clearly labeled demo data so you can see how it works. Press Start fresh in Settings when you want your own clean data.

## Privacy

- Default mode is local only. Nothing leaves your device.
- The app never asks for AI account passwords.
- Prompts and code are not collected. You log only provider, task, project, time saved, rating and optional cost or tokens.
- Sync is optional and off by default. No hosted sync endpoint is provided. It works only after you deploy the included worker in your own separate Cloudflare account and enter its endpoint.
- Sync passphrase stays on your device. If you lose it, synced data cannot be recovered, so keep a JSON export backup.

## Sync setup, short version

1. Use your own separate free Cloudflare account. No hosted endpoint is provided by default, and no custom domain is needed.
2. Follow `sync-worker/README.md` to create a D1 database and deploy the worker.
3. Paste the workers.dev URL into the dashboard Sync page.
4. Choose a long passphrase and push. Use the same URL and passphrase on another device to pull.

## Project structure

```text
index.html          Dashboard page
styles.css          Apple Clean sky blue and white UI
app.js              App logic, local storage, charts, import, export, sync client
assets/logo.svg     Product logo
assets/icons/       Provider icons, used only to identify each service
sync-worker/        Optional Cloudflare Worker plus D1 encrypted sync backend
landing/            Landing page source, live at meterly-ai.pages.dev
docs/screenshots/   Dashboard previews
```


## Roadmap

- Browser extension quick log button on AI websites, with user permission.
- API usage import for providers that offer official usage APIs.
- Team mode with per person and per project views.
- Budget alerts before renewal dates.
- More providers and custom provider support.

Roadmap items are planned, not built yet. They will be listed as features only when they ship.

## English and Bangla summary

**English:** Track every AI subscription, use and result in one free dashboard, then keep only the tools that earn their money.

**Bangla:** ChatGPT, Gemini, Perplexity, Claude shoho shob AI er khoroch, use ar result ek dashboard e dekhun. Jeta kajer na, setar subscription bondho kore taka bachan. Data prothome nijer device ei thake, chaile nijer alada free Cloudflare account e sync worker deploy kore encrypted sync o kora jay, default e kono hosted sync nai.

## Credit

Created by [MD Omar Makki](https://mdomarmakki.com) ([OmarMakki.Com](https://omarmakki.com)). Maintained by [Tech Makki](https://techmakki.com).

## License

Free and open source under [AGPL-3.0](LICENSE). Copyright MD Omar Makki, maintained by Tech Makki.

> Not affiliated with OpenAI, Google, Perplexity, Anthropic, Meta, DeepSeek, xAI or any other AI provider. Product names and icons belong to their owners and are used only to identify each service.
