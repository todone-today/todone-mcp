# todone for Claude

Read and change your [todone](https://todone.today) lists, tasks, calendar, goals and rewards by asking Claude in
your own words: "add milk to Groceries", "what's due this week?", "move the dentist to Friday", "log a run",
"can I afford movie night?".

Claude sees only the lists you make readable. Encrypted lists stay private: you choose which in todone, Account →
Privacy.

## Set it up

1. In todone, open Account → Connect an AI and pick Claude Code. Copy your todone code (it starts with `tdn_`). The same code works in all your AI apps.
2. Install this plugin in Claude Code and paste the code when Claude asks for the todone connection code. It is
   kept in your system's credential store:

   ```
   /plugin install todone --marketplace todone-today/todone-mcp
   ```

Needs Node.js 20 or newer. If your code ever leaks, press Make a new code in todone's Account; the old one stops working at once.

## What it runs, sends and stores

- It starts the `todone-mcp` package, version 0.2.0, from npm with `npx` (source:
  https://github.com/todone-today/todone-mcp).
- It talks only to https://app.todone.today/api with your todone code.
- It can read and change only lists you made readable (end-to-end encryption off). It has no key to open encrypted
  ones, and it cannot change your password, billing, sharing, privacy or your code.
- It stores nothing on disk.

Tools: lists (see, create, rename, delete to the Bin), tasks (add, change, tick off, move,
delete, search), calendar (see a range of days, schedule), goals (see progress, add, change, log, delete) and rewards
(see points, add, redeem, delete), in your personal or team workspaces.

Licence: GPL-3.0-only.
