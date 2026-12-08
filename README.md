# White Eyes — Discord Bot website

This is the White Eyes React/Vite website extracted from the supplied GitHub project.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Vite prints a local preview URL (usually http://localhost:3000).

## Build for production

```bash
npm install
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Publish on GitHub Pages

1. Upload/push the contents of this folder to `bencsy-dotcom/discordbot`, on its `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Open the **Actions** tab and let **Deploy website to GitHub Pages** finish.
5. The expected public address is:
   https://bencsy-dotcom.github.io/discordbot/

The included workflow builds the website and deploys `dist/` whenever code is pushed to `main`.
The Vite base path is configured for the `/discordbot/` GitHub Pages project URL.

## Notes

- This publishes the website frontend; it does not deploy or run the Discord bot itself.
- Review the Discord application ID and support/invite URLs in `src/data/botData.ts` before sharing the site.
- The pricing section is presentation content unless you separately connect a payment service.
- `.env.example` contains placeholders only. Do not commit real secrets or API keys.

## Dependency compatibility note

The `esbuild` development dependency is set to `^0.28.2` to match the peer dependency range used by Vite 8.
