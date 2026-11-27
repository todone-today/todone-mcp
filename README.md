# todone for AI apps

Connect Claude, ChatGPT, Gemini CLI, Cursor or any app that speaks MCP (Model Context Protocol) to your
[todone](https://todone.today) lists. Then ask in your own words: "add milk to Groceries", "what's on my plate this
week?", "move the dentist to Friday", "log a run", "can I afford movie night?". The AI reads and changes your lists,
tasks, calendar, goals and rewards itself.

**You choose what it sees.** Your lists are end-to-end encrypted, and AI apps can't read encrypted lists. In todone,
Account → Privacy, make readable the lists (and goals, Brainstorm, Bin) you want your AI to use. Everything else
stays private.

## Set it up

1. In todone, open **Account → Connect an AI** and pick your app. Copy what it shows; your todone code starts
   with `tdn_`. The same code works in all your AI apps. Keep it like a password.
2. Add todone to your AI app:

| App | How |
| --- | --- |
| Claude Code | `/plugin install todone --marketplace todone-today/todone-mcp`, then paste the code when asked. Or: `claude mcp add todone --env TODONE_CONNECT=tdn_… -- npx -y todone-mcp@0.2.0` |
| Claude Desktop | Download [todone.mcpb](https://github.com/todone-today/todone-mcp/releases/latest/download/todone.mcpb), open it, paste your code when Claude asks. Or add the block below in Settings → Developer → Edit Config. |
| ChatGPT (desktop app) | Copy the Terminal command from todone's **Connect an AI → ChatGPT** (your code is inside), paste it in Terminal, then quit and reopen ChatGPT. It adds todone to `~/.codex/config.toml` with the full path to `npx`, because ChatGPT starts it without your shell's `PATH`. Or fill in ChatGPT's custom MCP form with the block below, adding `PATH` set to the folder `which npx` prints. |
| Gemini CLI | `gemini extensions install https://github.com/todone-today/todone-mcp`, then paste the code when asked. |
| Cursor and others | Add the block below to the app's MCP settings (Cursor: `~/.cursor/mcp.json`). |

```json
{
  "mcpServers": {
    "todone": {
      "command": "npx",
      "args": ["-y", "todone-mcp@0.2.0"],
      "env": { "TODONE_CONNECT": "tdn_…" }
    }
  }
}
```

Needs Node.js 20 or newer. If your code ever leaks, press **Make a new code** in todone's Account; the old one stops working at once.

## What it can do

- **Lists**: see, create, rename, delete (tasks go to the Bin for 7 days). Lists it makes are readable.
- **Tasks**: add (with dates, repeats, effort, steps, notes), change, tick off (repeats roll forward), move, delete
  to the Bin, search.
- **Calendar**: what's on between two days; put a task on a day or take it off.
- **Goals**: see progress, add, change, log progress, mark reached, delete.
- **Rewards**: see them and your karma points, add, redeem, delete.
- **Teams**: every tool works in a team workspace you belong to.

## What it sends, and where

- It talks only to `https://app.todone.today/api` (or `TODONE_URL` if you set one), with your todone code.
- It reads and saves only readable lists. It has no key to open encrypted ones. What it reads goes to your AI app;
  what that app does with it is up to the app and its provider.
- The code can only read and save lists. It can't change your password, billing, sharing, privacy or the code
  itself.
- It stores nothing on disk. `npx` downloads the published `todone-mcp` package from npm when it starts.

## Settings

| Variable | |
| --- | --- |
| `TODONE_CONNECT` | The connection code from todone's Account. Required. |
| `TODONE_URL` | Another todone address (a self-hosted or local one). Default `https://app.todone.today`. |

## Develop

```sh
npm install
npm test          # unit tests
npm run typecheck
npm run build     # dist/todone-mcp.js, one file
npm run bundle    # dist/todone.mcpb, the Claude Desktop install file
TODONE_CONNECT=tdn_… TODONE_URL=http://localhost:3010 node dist/todone-mcp.js
```

Source: `src/main.ts` (the MCP server), `src/tools.ts` (the tools), `src/account.ts` (sign-in, reading and saving lists),
`src/ops.ts` (task changes). The Claude plugin is in `claude-plugin/`; the Gemini CLI extension is
`gemini-extension.json` with `GEMINI.md`.

## Licence

GPL-3.0-only. See [LICENSE](LICENSE).
