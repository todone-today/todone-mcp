# todone for Claude

Read and change your [todone](https://todone.today) lists, tasks, calendar, goals and rewards by asking Claude in
your own words: "add milk to Groceries", "what's due this week?", "move the dentist to Friday", "log a run",
"can I afford movie night?".

Your lists stay end-to-end encrypted: the connector runs on your computer and unlocks them there, the same way the
todone app does in your browser.

## Set it up

1. In todone, open Account → Connect an AI, name the connection and enter your password. Copy the connection code
   (it starts with `tdn_`). It's shown once.
2. Install this plugin in Claude Code and paste the code when Claude asks for the todone connection code. It is
   kept in your system's credential store:

   ```
   /plugin install todone --marketplace todone-today/todone-mcp
   ```

Needs Node.js 20 or newer. Remove the connection any time in todone's Account; the code stops working at once.

## What it runs, sends and stores

- It starts the `todone-mcp` package, version 0.1.0, from npm with `npx` (source:
  https://github.com/todone-today/todone-mcp).
- It talks only to https://app.todone.today/api with your connection's token. Lists travel encrypted; they are
  decrypted in memory on your computer to answer Claude.
- The connection can only read and save lists and fetch the keys to open them. It cannot change your password,
  billing, sharing or other connections.
- It stores nothing on disk.

Tools: lists (see, create, rename, delete to the Bin, encryption on or off), tasks (add, change, tick off, move,
delete, search), calendar (see a range of days, schedule), goals (see progress, add, change, log, delete) and rewards
(see points, add, redeem, delete), in your personal or team workspaces.

Licence: GPL-3.0-only.
