# EazyReader Vercel starter

A small Next.js app that shows how to use [@eazyreader/ai-sdk](https://www.npmjs.com/package/@eazyreader/ai-sdk) with the Vercel AI SDK.

- Chat: an `useChat` + `streamText` agent that can write Markdown and call `eazyreadTools()`. When a tool returns an Open in EazyReader link, the UI shows it.
- Markdown demo: paste Markdown or a public `.md` / `.txt` URL and get an Open in EazyReader link. This page does not need a model key.

EazyReader is a free Markdown reader for Mac and PC. Learn more at [eazyreader.ai](https://eazyreader.ai).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FChiadok%2Feazyreader-vercel-starter&env=AI_GATEWAY_API_KEY&envDescription=Your%20Vercel%20AI%20Gateway%20API%20key.%20Required%20for%20the%20chat.%20The%20Markdown%20demo%20works%20without%20it.&envLink=https%3A%2F%2Fvercel.com%2Fdocs%2Fai-gateway)

The Deploy Button works after this repository is public. You still add your own `AI_GATEWAY_API_KEY` on the Vercel project. The Markdown demo works without that key.

## Local development

Node 22 or later.

```bash
npm install
cp .env.example .env.local
```

Add your Vercel AI Gateway key to `.env.local`:

```bash
AI_GATEWAY_API_KEY=your_key
```

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the chat, or [http://localhost:3000/demo](http://localhost:3000/demo) for the no-key Markdown demo.

Useful scripts: `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Environment

This app uses one secret: `AI_GATEWAY_API_KEY`.

The chat calls the Vercel AI Gateway with the model string `openai/gpt-5-mini`. The Gateway reads `AI_GATEWAY_API_KEY` on its own. There is no second env var to set.

The Markdown demo talks only to the EazyReader tools (via the hosted MCP). It does not use the model key.

Do not commit `.env.local` or any file that holds a real key. `.env.example` is the only env file in the repo.

## How the tools work

`eazyreadTools()` from `@eazyreader/ai-sdk` builds five tools that match the hosted MCP tools at `https://eazyreader.ai/mcp`:

| Factory | What it does |
| --- | --- |
| `viewMarkdown` | Show Markdown in a reading view. Nothing is uploaded or stored. This tool does not return a shareable link. |
| `makeOpenLink` | Turn a public `.md` or `.txt` URL into an `https://eazyreader.ai/open?url=...` link. It does not fetch or store the file. |
| `publishMarkdown` | Store Markdown and return an unlisted, expiring reading link, a raw `.md` link, and an Open in EazyReader link. Anyone with the link can read the document. |
| `getInstallInfo` | Live download status for EazyReader on Mac and Windows PC, plus what is free. |
| `registerAgent` | Register an agent and return a claim URL and a one-time key. |

The chat route passes the full `eazyreadTools()` set into `streamText`, with `stopWhen: isStepCount(5)`, so the model can call a tool and then keep writing. The UI looks for `open_link` on tool results and renders an Open in EazyReader button.

The Markdown demo:

- If you paste a public `.md` or `.txt` URL, it calls `makeOpenLink`. Nothing is stored.
- If you paste Markdown text, it calls `publishMarkdown` and returns the Open in EazyReader link (and the reading link). That path stores an unlisted, expiring document. Do not paste secrets or personal data.

This app adds no telemetry of its own. The chat also sends your prompt to the model through AI Gateway. The tools only call the EazyReader MCP endpoint for the tool that ran.

## License

MIT. Copyright 2026 Dataholm LLC DBA EazyReader.
