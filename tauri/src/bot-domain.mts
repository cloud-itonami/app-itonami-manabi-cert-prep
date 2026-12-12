// Pure, fail-closed domain for the education bot paired with this app
// (bot-profile:cloud-itonami-8569, Community Learning Support). No I/O here:
// the page and the tests import it. Same rules as network-awai/app-itonami-rodo.

export const blueprintId = "cloud-itonami-8569";
// Production default. Build-time override for local/dev testing: `MANABI_BOTS_ORIGIN`
// (see scripts/build.mts). The committed source always keeps the production value.
export const botsOrigin = "https://bots.itonami.cloud";
export const assignmentsPath = "/v1/grok-bots/businesses";
export const activityPrefix = "/v1/grok-bots/bots/";
export const capability = "itonami-bot-read";
export const service = "itonami-grok-bots";
export const maxResponseBytes = 262144;
export const maxEvents = 20;

export interface BotOperationRoute {
  method: string;
  path: string;
  "query-params": string[];
}

export interface BotOperationEndpoint {
  origin: string;
  routes: BotOperationRoute[];
}

export interface BotOperation {
  capability: string;
  service: string;
  operation: string;
  consent: string;
  "data-categories": string[];
  endpoint: BotOperationEndpoint;
}

export interface BoundedJsonReader {
  read(): Promise<{ done: boolean; value?: Uint8Array | ArrayBufferView }>;
  cancel(): Promise<void>;
  releaseLock(): void;
}

export interface BoundedJsonBody {
  getReader?: () => BoundedJsonReader;
  cancel?: () => Promise<void>;
}

export interface BoundedJsonResponse {
  ok: boolean;
  status?: number;
  headers?: { get?: (name: string) => string | null } | null;
  body?: BoundedJsonBody | null;
  text: () => Promise<string>;
}

export type BotAssignment =
  | { state: "not-launched"; others: number }
  | {
      state: "launched";
      others: number;
      botId: string;
      status: string;
      tickCount: number;
      intervalMs: number;
      lastCheckpointAt: number | null;
      creditLimitMicros: number;
      debtMicros: number;
    };

export interface BotActivityEventView {
  id: string;
  type: string;
  occurredAt: string;
  at: number;
  error: string | null;
  digest: string;
}

export interface BotHealthResult {
  verdict: "not-launched" | "healthy" | "unknown" | "unhealthy";
  reasons: string[];
}

// Every request is its own operation and needs its own trusted user choice.
// The activity route uses an exact parameterized path (not an open prefix), so
// the runtime enforces a single <=128-char ASCII :bot_id segment and the trailing
// /activity segment; activityUrl also validates the id fail-closed.
export const operations: BotOperation[] = [
  {
    capability, service, operation: "read-assignments", consent: "each-operation",
    "data-categories": ["request-ip"],
    endpoint: { origin: botsOrigin, routes: [{ method: "GET", path: assignmentsPath, "query-params": [] }] },
  },
  {
    capability, service, operation: "read-activity", consent: "each-operation",
    "data-categories": ["request-ip", "bot-id"],
    endpoint: { origin: botsOrigin, routes: [{ method: "GET", path: `${activityPrefix}:bot_id/activity`, "query-params": [] }] },
  },
];

export class Refused extends Error {
  reason: string;
  constructor(reason: string) {
    super(reason);
    this.reason = reason;
  }
}

const refuse = (reason: string): never => { throw new Refused(reason); };
const isObj = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);
const match = (re: RegExp, s: unknown): s is string => typeof s === "string" && re.test(s);
const natInt = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
const posInt = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x > 0;
const shortText = (x: unknown, n: number): x is string => typeof x === "string" && x.trim() !== "" && x.length <= n;

export const safeId = (x: unknown): x is string => match(/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/u, x)
  && !x.includes("..")
  && !["__proto__", "constructor", "prototype"].includes(x);

export const assignmentsUrl = (): string => botsOrigin + assignmentsPath;
export const activityUrl = (botId: unknown): string => {
  if (!safeId(botId)) refuse("unsafe-bot-id");
  return `${botsOrigin}${activityPrefix}${botId}/activity`;
};

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder("utf-8", { fatal: true });

// Streaming byte-bounded JSON reader. Enforces maxResponseBytes on actual UTF-8
// bytes (not UTF-16 code units) and cancels the body stream immediately if the
// cap is exceeded, even when Content-Length is absent or spoofed.
export const readBoundedJson = async (response: BoundedJsonResponse, maxBytes: number = maxResponseBytes): Promise<unknown> => {
  if (!posInt(maxBytes)) throw new RangeError("invalid maxBytes");
  if (!response?.ok) throw new Error(`HTTP ${response?.status ?? "unknown"}`);
  const rawLength = response.headers?.get?.("content-length");
  if (rawLength != null && rawLength.trim() !== "") {
    const declared = Number(rawLength);
    if (!Number.isFinite(declared) || declared < 0 || declared > maxBytes) {
      try { await response.body?.cancel?.(); } catch {}
      throw new Error("response too large");
    }
  }
  if (response.body && typeof response.body.getReader === "function") {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const bytes = value instanceof Uint8Array
          ? value
          : new Uint8Array(value!.buffer, value!.byteOffset, value!.byteLength);
        total += bytes.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error("response too large");
        }
        chunks.push(bytes);
      }
    } finally {
      try { reader.releaseLock(); } catch {}
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(utf8Decoder.decode(merged)) as unknown;
  }
  const text = await response.text();
  if (utf8Encoder.encode(text).byteLength > maxBytes) throw new Error("response too large");
  return JSON.parse(text) as unknown;
};

export const parseTime = (s: unknown): number | null => {
  if (!match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/u, s)) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
};

// ---- bundled profile -------------------------------------------------------

export const profileProblems = (doc: unknown): string[] => {
  const rec = isObj(doc) ? doc : null;
  const p = rec && isObj(rec.profile) ? rec.profile : null;
  const bp = p && isObj(p.business_blueprint) ? p.business_blueprint : null;
  const money = p && isObj(p.money) ? p.money : null;
  const prov = rec && isObj(rec.provenance) ? rec.provenance : null;
  const topMission = rec && isObj(rec.mission) ? rec.mission : null;
  const pMission = p && isObj(p.mission) ? p.mission : null;
  const healthRule = p && isObj(p.health_rule) ? p.health_rule : null;
  const problems: string[] = [];
  if (rec?.schema !== "itonami.business-bot-profile.v1") problems.push("schema");
  if (!match(/^[0-9a-f]{40}$/u, prov?.revision)) problems.push("provenance");
  if (p?.profile_id !== `bot-profile:${blueprintId}`) problems.push("profile-id");
  if (bp?.id !== blueprintId) problems.push("blueprint");
  if (!String(topMission?.statement ?? "").includes("労働から解放")) problems.push("mission");
  if (pMission?.domain_family !== "education") problems.push("domain-family");
  if (!(Array.isArray(money?.allowed_services) && money.allowed_services.every((s) => typeof s === "string" && ["murakumo", "kotobase"].includes(s)))) problems.push("allowed-services");
  if (healthRule?.fail_closed !== true) problems.push("health-rule");
  return problems;
};

// ---- assignment list -------------------------------------------------------

// Absent blueprint => not launched. Any shape we cannot verify is refused,
// never shown as launched or healthy.
export const assignment = (body: unknown): BotAssignment => {
  const rows = isObj(body) ? body.data : undefined;
  if (!(isObj(body) && body.object === "list" && Array.isArray(rows) && rows.length <= 500)) refuse("assignment-list-shape");
  const typedRows = rows as unknown[];
  const mine = typedRows.filter((r) => isObj(r) && isObj(r.business) && r.business.id === blueprintId);
  if (mine.length === 0) return { state: "not-launched", others: typedRows.length };
  if (mine.length > 1) refuse("assignment-duplicate");
  const first = mine[0] as Record<string, unknown>;
  const bot = first.bot;
  const pos = first.position;
  if (!(isObj(bot) && bot.configured === true && safeId(bot.bot_id) && shortText(bot.status, 40)
    && posInt(bot.interval_ms) && natInt(bot.tick_count)
    && (bot.last_checkpoint_at == null || natInt(bot.last_checkpoint_at)))) refuse("assignment-bot-shape");
  if (!(isObj(pos) && pos.bot_id === (bot as Record<string, unknown>).bot_id && pos.transferable === false && pos.onchain_token === false
    && natInt(pos.credit_limit_micros) && natInt(pos.debt_micros))) refuse("assignment-position-shape");
  const validBot = bot as Record<string, unknown>;
  const validPos = pos as Record<string, unknown>;
  return {
    state: "launched",
    others: typedRows.length - 1,
    botId: validBot.bot_id as string,
    status: validBot.status as string,
    tickCount: validBot.tick_count as number,
    intervalMs: validBot.interval_ms as number,
    lastCheckpointAt: (validBot.last_checkpoint_at as number | null | undefined) ?? null,
    creditLimitMicros: validPos.credit_limit_micros as number,
    debtMicros: validPos.debt_micros as number,
  };
};

// ---- activity feed ---------------------------------------------------------

const eventView = (botId: string, e: unknown): BotActivityEventView => {
  const rec = isObj(e) ? e : null;
  const at = parseTime(rec?.occurred_at);
  const evt = rec && isObj(rec.event) ? rec.event : null;
  const err = evt?.error;
  const integrity = rec && isObj(rec.integrity) ? rec.integrity : null;
  if (!(rec && rec.schema === "itonami.bot-activity.v1" && rec.bot_id === botId && shortText(rec.activity_id, 200)
    && shortText(rec.type, 80) && at !== null && integrity?.algorithm === "sha256"
    && match(/^[0-9a-f]{64}$/u, integrity?.digest) && (err == null || typeof err === "string"))) refuse("activity-event-shape");
  const validRec = rec as Record<string, unknown>;
  const validIntegrity = integrity as Record<string, unknown>;
  return {
    id: validRec.activity_id as string,
    type: validRec.type as string,
    occurredAt: validRec.occurred_at as string,
    at: at as number,
    error: typeof err === "string" && err.trim() !== "" ? err.slice(0, 300) : null,
    digest: validIntegrity.digest as string,
  };
};

export const activity = (body: unknown, botId: unknown): BotActivityEventView[] => {
  if (!safeId(botId)) refuse("unsafe-bot-id");
  if (!(isObj(body) && body.schema === "itonami.bot-activity-feed.v1" && body.bot_id === botId
    && body.public_by_design === true && Array.isArray(body.data) && body.data.length <= 500)) refuse("activity-feed-shape");
  const typedBody = body as { data: unknown[] };
  return typedBody.data.map((e) => eventView(botId as string, e)).sort((a, b) => b.at - a.at).slice(0, maxEvents);
};

// ---- health ----------------------------------------------------------------

// Fail closed. `running` alone is never healthy: the checkpoint must be recent
// and the newest public event must carry no error. events === null means the
// feed has not been read, which is unknown rather than healthy.
export const health = (
  a: BotAssignment | null | undefined,
  events: ReadonlyArray<{ at: number; error: string | null }> | null | undefined,
  nowMs: number,
): BotHealthResult => {
  if (a?.state !== "launched") return { verdict: "not-launched", reasons: ["bot-not-launched"] };
  const cp = a.lastCheckpointAt;
  const reasons: string[] = [];
  if (a.status !== "running") reasons.push(`status-${a.status}`);
  if (cp == null) reasons.push("no-checkpoint");
  else if (!natInt(cp) || !natInt(nowMs) || !posInt(a.intervalMs) || nowMs - cp < 0 || nowMs - cp > 2 * a.intervalMs) {
    reasons.push("checkpoint-stale");
  }
  if (events == null) reasons.push("activity-not-read");
  else if (events.length === 0) reasons.push("no-activity");
  else if (events[0].error) reasons.push("latest-event-error");
  const verdict = reasons.length === 0 ? "healthy"
    : reasons.length === 1 && reasons[0] === "activity-not-read" ? "unknown" : "unhealthy";
  return { verdict, reasons };
};
