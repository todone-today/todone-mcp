import type { List } from "@todone/sdk/tasks";

// The connection code from todone's Account: "tdn_<token>". It signs this computer in. Codes from 0.1 carried a
// key secret after a dot; it's no longer used and ignored.
export function parseCode(code: string) {
  const m = /^(tdn_[A-Za-z0-9_-]{32,64})(?:\.[A-Za-z0-9_-]{43})?$/.exec(code.trim());
  if (!m) throw new Error("TODONE_CONNECT doesn't look right. Copy it again from todone: Account → Connect an AI.");
  return { token: m[1] };
}

type Stored = List & { data?: string };
export type Workspace = string; // "personal" or a team's id
// What a workspace keeps encrypted, so AI apps can't read it (the person decides in todone: Account → Privacy).
export type Locked = { lists: number; goals: boolean; ideas: boolean; bin: boolean };

// One signed-in account. It reads and saves only lists that are readable (end-to-end encryption switched off in
// todone's Account → Privacy); encrypted ones stay sealed: this connector has no key to open them.
export class Account {
  user = "";
  name = "";
  private url: string;
  private token: string;
  private locks = new Map<Workspace, Locked>();
  constructor(url: string, code: { token: string }) {
    this.url = url;
    this.token = code.token;
  }
  // Where the person makes lists readable for AI apps.
  get privacy() {
    return `${this.url}/app#privacy`;
  }

  async call<T>(method: string, path: string, body?: unknown, ws: Workspace = "personal"): Promise<T> {
    const r = await fetch(`${this.url}/api${path}`, {
      method,
      headers: {
        authorization: `Bearer ${this.token}`,
        "x-todone-workspace": ws,
        // Always JSON when it writes: the server refuses body-less writes that look like a cross-site form.
        ...(method === "GET" ? {} : { "content-type": "application/json" }),
      },
      body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
    });
    const j = (await r.json().catch(() => null)) as { error?: string } | null;
    if (!r.ok) throw new Error(j?.error ?? `todone answered ${r.status}`);
    return j as T;
  }

  async start() {
    const self = await this.call<{ name: string; user: string }>("GET", "/connectors/self");
    this.user = self.user;
    this.name = self.name;
  }

  // The readable lists; what's encrypted is noted in `locked(ws)`.
  async lists(ws: Workspace = "personal"): Promise<List[]> {
    const rows = await this.call<Stored[]>("GET", "/lists", undefined, ws);
    const sealed = rows.filter((r) => r.data);
    this.locks.set(ws, {
      lists: sealed.filter((r) => !r.kind).length,
      goals: sealed.some((r) => r.kind === "goals"),
      ideas: sealed.some((r) => r.kind === "ideas"),
      bin: sealed.some((r) => r.kind === "bin"),
    });
    return rows
      .filter((r) => !r.data)
      .map((r) => ({ ...r, plain: true }))
      .sort((a, b) => (a.position ?? 1e9) - (b.position ?? 1e9));
  }
  locked(ws: Workspace = "personal"): Locked {
    return this.locks.get(ws) ?? { lists: 0, goals: false, ideas: false, bin: false };
  }
  // A clear message for the AI to pass on when something it needs is encrypted.
  // `lead`: what's encrypted, as the start of a sentence ("Goals and rewards are"); `them`: it's plural.
  sealed(lead: string, them = false) {
    const it = them ? "them" : "it";
    return new Error(
      `${lead} end-to-end encrypted, so AI apps can't read ${it}. Ask the person to make ${it} readable in todone: Account → Privacy (${this.privacy}). Or they can do this in the todone app.`,
    );
  }

  // Made readable: this connector can't encrypt.
  async create(ws: Workspace, l: { id: string; name: string; tasks: unknown[]; kind?: List["kind"] }) {
    const stored = await this.call<Stored>("POST", "/lists", { id: l.id, kind: l.kind ?? "list", name: l.name, tasks: l.tasks }, ws);
    return { ...stored, plain: true } as List;
  }

  // Changes one list from what's saved now; if someone saved in between (the app, another AI), it reads again
  // and redoes the change, so nobody's edit is overwritten. `f` returning null deletes the list.
  async change(ws: Workspace, id: string, f: (l: List) => List | null): Promise<List | null> {
    for (let tries = 0; tries < 4; tries++) {
      const base = (await this.lists(ws)).find((l) => l.id === id);
      if (!base) throw new Error("That list isn't there any more, or it was encrypted again.");
      const next = f(base);
      if (!next) {
        await this.call("DELETE", `/lists/${encodeURIComponent(id)}`, undefined, ws);
        return null;
      }
      const r = await this.call<{ ok: boolean; list: Stored | null }>(
        "PUT",
        `/lists/${encodeURIComponent(id)}`,
        { version: base.version, name: next.name, tasks: next.tasks, icon: next.icon },
        ws,
      );
      if (r.ok && r.list && !r.list.data) return { ...r.list, plain: true };
    }
    throw new Error("The list kept changing while saving. Try again.");
  }
}
