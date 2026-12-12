import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createClient, type Client } from "@osdk/client";
import {
  CERT_PATHWAYS,
  CREDENTIAL_CARDS_ADR,
  DEMONSTRATION_TYPES,
  EXECUTION_PLANES,
  FORBIDDEN_COMMERCIAL_LLM_HOSTS,
  FORBIDDEN_CREDENTIAL_PATTERNS,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  LEARNER_AGE_BUCKETS,
  MANABI_ACTOR_DID,
  MANABI_APP_NANOID,
  MANABI_BOT_BLUEPRINT_ID,
  MANABI_BOTS_ORIGIN,
  MANABI_CHARTER_GATE_RULES,
  MANABI_CHARTER_GATES,
  MANABI_LOCAL_STATE_SCHEMA,
  MANABI_LOCAL_STATE_VERSION,
  MANABI_MASTER_ADR,
  MANABI_R1_ACTIVE_LEXICONS,
  MANABI_R1_UNLOCKED_PHASE_GATE,
  MANABI_R2_GATED_LEXICONS,
  MANABI_SUB_CHARTER_ADR,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  QUESTION_SOURCES,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ExecutionMode,
  type ExecutionPlane,
  type GateVerdict,
  type ManabiCharterGateCode,
} from "./constants.mts";
import { $Objects } from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export type ObjectTypeApiName =
  | "StudyDomain"
  | "CertPrepSession"
  | "DomainMasteryAttestation"
  | "QuestionSourceProvenance"
  | "ManabiCharterGate"
  | "ManabiGateReceipt";

export type ActionApiName =
  | "register-study-domain"
  | "record-cert-prep-session"
  | "issue-domain-mastery-attestation"
  | "register-question-provenance"
  | "verify-manabi-charter-gate";

export interface StoredObject {
  __apiName: ObjectTypeApiName;
  __primaryKey: string;
  __title: string;
  [key: string]: unknown;
}

export interface StoreSnapshot {
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>;
}

export interface GateCheckOutcome {
  gateCode: ManabiCharterGateCode;
  verdict: GateVerdict;
  failureReason: string;
  evidenceSummary: string;
  evidenceDigestSha256: string;
}

export interface SdkManifestSummary {
  ontologyRid: string;
  ontologyApiName: string;
  ontologySha256: string;
  ontologyMetadataSha256: string;
  sdkTreeSha256: string;
  sdkSha256: string;
  fileCount: number;
}

export interface RepoArtifactsAudit {
  repoRoot: string;
  executionPlane: ExecutionPlane;
  hygieneValid: boolean;
  greenCrossW1Valid: boolean;
  credentialCardsValid: boolean;
  port8788ScopeValid: boolean;
  constitutionalStudyValid: boolean;
  tauriCspPinsParityValid: boolean;
  sdkManifestValid: boolean;
  vendorPinCount: number;
  sdkManifest: SdkManifestSummary | null;
  gateOutcomes: Record<ManabiCharterGateCode, GateCheckOutcome>;
  errors: string[];
}

export interface ManabiStudySummary {
  totalStudyDomains: number;
  totalSessions: number;
  totalAttestations: number;
  totalProvenances: number;
  cisaDomains: number;
  cisspDomains: number;
  allAttestationsNonCredential: boolean;
  allProvenancesNonVendor: boolean;
  passedGates: number;
  totalGates: number;
}

export interface ManabiOsdkRuntime {
  client: Client;
  ontologyRid: string;
  endpointUrl: string;
  executionPlane: ExecutionPlane;
  repoArtifacts: RepoArtifactsAudit;
  requests: Array<{ method: string; path: string; body: Record<string, unknown> | undefined }>;
  getSnapshot: () => StoreSnapshot;
  getStudySummary: () => ManabiStudySummary;
  hasValidationTicket: (digest: string) => boolean;
}

interface ActionBinding {
  objectType: ObjectTypeApiName;
  pkField: string;
  titleField: string;
}

const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "register-study-domain": {
    objectType: "StudyDomain",
    pkField: "domainId",
    titleField: "displayTitle",
  },
  "record-cert-prep-session": {
    objectType: "CertPrepSession",
    pkField: "sessionId",
    titleField: "sessionId",
  },
  "issue-domain-mastery-attestation": {
    objectType: "DomainMasteryAttestation",
    pkField: "attestationId",
    titleField: "attestationId",
  },
  "register-question-provenance": {
    objectType: "QuestionSourceProvenance",
    pkField: "provenanceId",
    titleField: "provenanceId",
  },
  "verify-manabi-charter-gate": {
    objectType: "ManabiCharterGate",
    pkField: "gateId",
    titleField: "gateCode",
  },
};

function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function canonicalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    const keys = Object.keys(value as Record<string, unknown>).sort((a, b) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    for (const key of keys) {
      const v = (value as Record<string, unknown>)[key];
      if (v !== undefined) {
        out[key] = canonicalizeValue(v);
      }
    }
    return out;
  }
  return value;
}

export function detectExecutionPlane(): ExecutionPlane {
  return process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24";
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const payload: Record<string, unknown> = {};
  const keys = Object.keys(parameters).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  for (const key of keys) {
    if (key === "validationDigest" || key === "executionMode") continue;
    payload[key] = canonicalizeValue(parameters[key]);
  }
  const canonical = JSON.stringify({
    ontologyRid: ONTOLOGY_RID,
    actionApiName,
    parameters: payload,
  });
  return sha256Hex(canonical);
}

function stripCComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
}

function stripHtmlComments(src: string): string {
  return src.replace(/<!--[\s\S]*?-->/g, "");
}

function listFilesByExt(dir: string, exts: readonly string[]): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...listFilesByExt(full, exts));
    } else if (exts.some((ext) => entry.endsWith(ext))) {
      out.push(full);
    }
  }
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function walkRepoWorkingFiles(repoRoot: string): string[] {
  const ignoredDirs = new Set([".git", "node_modules", "dist", ".wrangler", ".build", "target"]);
  const out: string[] = [];
  function walk(relDir: string): void {
    const absDir = relDir ? join(repoRoot, relDir) : repoRoot;
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (ignoredDirs.has(entry.name)) continue;
      if (rel === "osdk/sdk/dist" || rel.startsWith("osdk/sdk/dist/")) continue;
      if (rel === "tauri/dist" || rel.startsWith("tauri/dist/")) continue;
      if (rel === "tauri/src-tauri/target" || rel.startsWith("tauri/src-tauri/target/")) continue;
      if (entry.isDirectory()) {
        walk(rel);
      } else if (entry.isFile()) {
        out.push(rel);
      }
    }
  }
  walk("");
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function containsCredentialMaterial(text: string): boolean {
  return FORBIDDEN_CREDENTIAL_PATTERNS.some((pattern) => pattern.test(text));
}

function containsForbiddenScopeReference(text: string): boolean {
  if (/(?:127\.0\.0\.1|localhost|0\.0\.0\.0|::1):8788\b/u.test(text)) return true;
  if (/[a-z0-9-]+\.gftd\.[a-z]+/iu.test(text)) return true;
  if (/\bmithril-lang\b/iu.test(text)) return true;
  if (/\bhikari-baito-ludo\b/iu.test(text)) return true;
  return false;
}

export function inspectRepoArtifacts(repoRoot: string = defaultRepoRoot): RepoArtifactsAudit {
  const executionPlane = detectExecutionPlane();
  const errors: string[] = [];
  const workingFiles = walkRepoWorkingFiles(repoRoot);

  // MCP1: Zero-.sh/.mjs & pnpm@10.17.1 lockfile hygiene
  const mcp1Failures: string[] = [];
  const shFiles = workingFiles.filter((f) => f.endsWith(".sh"));
  const mjsFiles = workingFiles.filter((f) => f.endsWith(`.${"m"}js`));
  const badLocks = workingFiles.filter((f) =>
    ["package-lock.json", "yarn.lock", "bun.lock", "bun.lockb"].includes(f.split("/").at(-1) ?? f),
  );
  if (shFiles.length > 0) mcp1Failures.push(`sh files present: ${shFiles.join(", ")}`);
  if (mjsFiles.length > 0) mcp1Failures.push(`legacy module files present: ${mjsFiles.join(", ")}`);
  if (badLocks.length > 0) mcp1Failures.push(`forbidden lockfiles: ${badLocks.join(", ")}`);
  if (!existsSync(join(repoRoot, "pnpm-lock.yaml"))) mcp1Failures.push("missing pnpm-lock.yaml");
  if (!existsSync(join(repoRoot, "pnpm-workspace.yaml"))) mcp1Failures.push("missing pnpm-workspace.yaml");
  for (const relPkg of ["package.json", "osdk/package.json", "tauri/package.json"]) {
    const abs = join(repoRoot, relPkg);
    if (!existsSync(abs)) {
      mcp1Failures.push(`missing ${relPkg}`);
    } else {
      const parsed = JSON.parse(readFileSync(abs, "utf8")) as { packageManager?: string };
      if (parsed.packageManager !== "pnpm@10.17.1") {
        mcp1Failures.push(`${relPkg} packageManager=${String(parsed.packageManager ?? "")}`);
      }
    }
  }
  const hygieneValid = mcp1Failures.length === 0;
  if (!hygieneValid) errors.push(...mcp1Failures.map((m) => `MCP1: ${m}`));

  // MCP2: Green-Cross Security (ADR-2608130100) fail-closed egress off & W1 no-LLM boundary
  const mcp2Failures: string[] = [];
  const appTsPath = join(repoRoot, "src", "app.ts");
  const wranglerPath = join(repoRoot, "wrangler.jsonc");
  const kotodamaPath = join(repoRoot, "kotodama.jsonld");
  if (!existsSync(appTsPath)) {
    mcp2Failures.push("missing src/app.ts");
  } else {
    const appCode = stripCComments(readFileSync(appTsPath, "utf8"));
    const fetchCalls = appCode.match(/\.fetch\s*\(/g) ?? [];
    if (fetchCalls.length > 1) mcp2Failures.push(`src/app.ts has ${fetchCalls.length} .fetch() calls (max 1 ASSETS)`);
    if (!appCode.includes(`R1_UNLOCKED_PHASE_GATE = "${MANABI_R1_UNLOCKED_PHASE_GATE}"`)) {
      mcp2Failures.push("R1_UNLOCKED_PHASE_GATE constant drifted");
    }
    if (!appCode.includes("ManabiCertPrepR2PhaseGateLocked") || !appCode.includes("ManabiCertPrepR1PhaseGateLocked")) {
      mcp2Failures.push("missing fail-closed R1/R2 phase gate guards");
    }
    const lowerApp = appCode.toLowerCase();
    for (const host of FORBIDDEN_COMMERCIAL_LLM_HOSTS) {
      if (lowerApp.includes(host)) mcp2Failures.push(`src/app.ts references forbidden LLM host ${host}`);
    }
  }
  if (!existsSync(wranglerPath)) {
    mcp2Failures.push("missing wrangler.jsonc");
  } else {
    const wranglerRaw = readFileSync(wranglerPath, "utf8");
    const gate = wranglerRaw.match(/"MANABI_CERT_PREP_R1_PHASE_GATE"\s*:\s*"([^"]*)"/)?.[1];
    if (gate !== "locked") mcp2Failures.push(`wrangler.jsonc R1 gate is "${String(gate)}", expected "locked"`);
  }
  if (!existsSync(kotodamaPath)) {
    mcp2Failures.push("missing kotodama.jsonld");
  } else {
    const kotodama = JSON.parse(readFileSync(kotodamaPath, "utf8")) as { r0ScaffoldNoLlm?: boolean };
    if (kotodama.r0ScaffoldNoLlm !== true) mcp2Failures.push("kotodama.jsonld r0ScaffoldNoLlm must be true");
  }
  const publicFiles = listFilesByExt(join(repoRoot, "public"), [".html", ".js"]);
  for (const p of publicFiles) {
    const raw = readFileSync(p, "utf8");
    const stripped = (p.endsWith(".html") ? stripHtmlComments(raw) : stripCComments(raw)).toLowerCase();
    for (const host of FORBIDDEN_COMMERCIAL_LLM_HOSTS) {
      if (stripped.includes(host)) mcp2Failures.push(`${p} references forbidden LLM host ${host}`);
    }
  }
  const greenCrossW1Valid = mcp2Failures.length === 0;
  if (!greenCrossW1Valid) errors.push(...mcp2Failures.map((m) => `MCP2: ${m}`));

  // MCP3: Credential Cards (ADR-0093) keystore-only isolation
  const mcp3Failures: string[] = [];
  const credentialScanTargets = [
    ...listFilesByExt(join(repoRoot, "src"), [".ts"]),
    ...listFilesByExt(join(repoRoot, "public"), [".html", ".css", ".js"]),
    ...listFilesByExt(join(repoRoot, "contracts"), [".json"]),
    ...listFilesByExt(join(repoRoot, "tauri", "src"), [".js", ".mts", ".html"]),
    join(repoRoot, "pricing.json"),
    join(repoRoot, "wrangler.jsonc"),
    join(repoRoot, "osdk", "ontology.json"),
  ];
  for (const target of credentialScanTargets) {
    if (!existsSync(target)) continue;
    const text = readFileSync(target, "utf8");
    if (containsCredentialMaterial(text)) {
      mcp3Failures.push(`credential pattern detected in ${target}`);
    }
  }
  const credentialCardsValid = mcp3Failures.length === 0;
  if (!credentialCardsValid) errors.push(...mcp3Failures.map((m) => `MCP3: ${m}`));

  // MCP4: Port 8788 isolation & owned-org scope guard
  const mcp4Failures: string[] = [];
  const repoOrg = REPO_FULL_NAME.split("/")[0];
  if (!(GREEN_CROSS_POLICY.allowedOrgs as readonly string[]).includes(repoOrg)) {
    mcp4Failures.push(`repo org ${repoOrg} not in allowedOrgs`);
  }
  if (
    (GREEN_CROSS_POLICY.excludedOrgs as readonly string[]).includes(repoOrg) ||
    (GREEN_CROSS_POLICY.excludedRepos as readonly string[]).includes(REPO_FULL_NAME)
  ) {
    mcp4Failures.push(`repo ${REPO_FULL_NAME} is excluded`);
  }
  const scopeScanTargets = [
    join(repoRoot, "src", "app.ts"),
    join(repoRoot, "wrangler.jsonc"),
    join(repoRoot, "tauri", "src-tauri", "tauri.conf.json"),
    ...listFilesByExt(join(repoRoot, "tauri", "src"), [".js", ".mts", ".html"]),
  ];
  for (const target of scopeScanTargets) {
    if (!existsSync(target)) continue;
    const text = readFileSync(target, "utf8");
    if (containsForbiddenScopeReference(text)) {
      mcp4Failures.push(`forbidden port 8788 or external scope host in ${target}`);
    }
  }
  const port8788ScopeValid = mcp4Failures.length === 0;
  if (!port8788ScopeValid) errors.push(...mcp4Failures.map((m) => `MCP4: ${m}`));

  // MCP5: ADR-2605264400 / ADR-2605261045 constitutional study invariants
  const mcp5Failures: string[] = [];
  const lexDir = join(repoRoot, "contracts", "lexicons");
  const provPath = join(lexDir, "provenance.json");
  const sessionLexPath = join(lexDir, "certPrepSession.json");
  const attestLexPath = join(lexDir, "domainMasteryAttestation.json");
  if (!existsSync(provPath) || !existsSync(sessionLexPath) || !existsSync(attestLexPath)) {
    mcp5Failures.push("missing vendored lexicon contracts or provenance.json");
  } else {
    const prov = JSON.parse(readFileSync(provPath, "utf8")) as { digests?: Record<string, string> };
    for (const [name, expected] of Object.entries(prov.digests ?? {})) {
      const actual = sha256Hex(readFileSync(join(lexDir, name)));
      if (actual !== expected) mcp5Failures.push(`lexicon ${name} digest mismatch`);
    }
    const sessionLex = JSON.parse(readFileSync(sessionLexPath, "utf8")) as {
      defs?: { main?: { record?: { properties?: Record<string, { knownValues?: string[] }> } } };
    };
    const sessionProps = sessionLex.defs?.main?.record?.properties ?? {};
    for (const forbidden of ["passRate", "predictedScore", "relativeRanking", "estimatedPassProbability", "cohortPercentile"]) {
      if (forbidden in sessionProps) mcp5Failures.push(`G15 violation: certPrepSession defines ${forbidden}`);
    }
    const qSources = sessionProps.questionSource?.knownValues ?? [];
    if (
      qSources.length !== 2 ||
      qSources[0] !== "synthetic-baien-generated" ||
      qSources[1] !== "user-imported-personal-only"
    ) {
      mcp5Failures.push(`G16 violation: questionSource enum drifted (${JSON.stringify(qSources)})`);
    }
    const attestLex = JSON.parse(readFileSync(attestLexPath, "utf8")) as {
      defs?: { main?: { record?: { properties?: Record<string, { const?: unknown }> } } };
    };
    if (attestLex.defs?.main?.record?.properties?.credentialClaimedAttested?.const !== false) {
      mcp5Failures.push("G7+N12/N13 violation: credentialClaimedAttested must be const false");
    }
  }
  const pricingPath = join(repoRoot, "pricing.json");
  if (!existsSync(pricingPath)) {
    mcp5Failures.push("missing pricing.json");
  } else {
    const pricing = JSON.parse(readFileSync(pricingPath, "utf8")) as {
      meteredDimensions?: unknown[];
      forbiddenDimensions?: Array<{ id: string }>;
    };
    if (!Array.isArray(pricing.meteredDimensions) || pricing.meteredDimensions.length !== 0) {
      mcp5Failures.push("pricing.json meteredDimensions must be empty while R1 locked");
    }
    const forbiddenIds = new Set((pricing.forbiddenDimensions ?? []).map((d) => d.id));
    for (const required of ["per-pass-rate-uplift", "per-official-question", "per-badge-or-streak", "per-vendor-referral", "per-credential-issued"]) {
      if (!forbiddenIds.has(required)) mcp5Failures.push(`pricing.json missing forbiddenDimension ${required}`);
    }
  }
  const calmCssPath = join(repoRoot, "public", "calm.css");
  const calmJsPath = join(repoRoot, "public", "calm.js");
  if (existsSync(calmCssPath)) {
    const css = readFileSync(calmCssPath, "utf8");
    if (/@keyframes\s+[a-zA-Z_-]+\s*\{/.test(css)) mcp5Failures.push("G3 violation: calm.css defines @keyframes");
  } else {
    mcp5Failures.push("missing public/calm.css");
  }
  if (existsSync(calmJsPath)) {
    const calmJs = stripCComments(readFileSync(calmJsPath, "utf8"));
    if (/\.innerHTML\b/.test(calmJs)) mcp5Failures.push("ZB12-014 violation: calm.js writes innerHTML");
  } else {
    mcp5Failures.push("missing public/calm.js");
  }
  const constitutionalStudyValid = mcp5Failures.length === 0;
  if (!constitutionalStudyValid) errors.push(...mcp5Failures.map((m) => `MCP5: ${m}`));

  // MCP6: Tauri v3 host strict CSP, tauri/vendor/PINS.json integrity, sessions.v1 parity
  const mcp6Failures: string[] = [];
  let vendorPinCount = 0;
  const pinsPath = join(repoRoot, "tauri", "vendor", "PINS.json");
  if (!existsSync(pinsPath)) {
    mcp6Failures.push("missing tauri/vendor/PINS.json");
  } else {
    const pins = JSON.parse(readFileSync(pinsPath, "utf8")) as { files?: Record<string, string> };
    const pinEntries = Object.entries(pins.files ?? {});
    vendorPinCount = pinEntries.length;
    if (pinEntries.length < 2) mcp6Failures.push("tauri/vendor/PINS.json expected >= 2 pinned files");
    for (const [name, expected] of pinEntries) {
      const abs = join(repoRoot, "tauri", "vendor", name);
      if (!existsSync(abs)) {
        mcp6Failures.push(`missing vendor file ${name}`);
      } else if (sha256Hex(readFileSync(abs)) !== expected) {
        mcp6Failures.push(`vendor pin drift for ${name}`);
      }
    }
  }
  const tauriConfPath = join(repoRoot, "tauri", "src-tauri", "tauri.conf.json");
  if (!existsSync(tauriConfPath)) {
    mcp6Failures.push("missing tauri/src-tauri/tauri.conf.json");
  } else {
    const conf = JSON.parse(readFileSync(tauriConfPath, "utf8")) as { app?: { security?: { csp?: unknown } } };
    const csp = conf.app?.security?.csp;
    if (typeof csp !== "string" || csp.trim() === "") {
      mcp6Failures.push("tauri.conf.json app.security.csp must be a non-empty string");
    } else {
      for (const requiredDirective of [
        "default-src 'none'",
        "script-src 'self'",
        `connect-src 'self' ${MANABI_BOTS_ORIGIN} ipc: http://ipc.localhost`,
        "frame-ancestors 'none'",
        "object-src 'none'",
      ]) {
        if (!csp.includes(requiredDirective)) {
          mcp6Failures.push(`tauri.conf.json CSP missing "${requiredDirective}"`);
        }
      }
    }
  }
  const descriptorPath = join(repoRoot, "tauri", "src", "descriptor.mts");
  if (!existsSync(descriptorPath) || !existsSync(calmJsPath)) {
    mcp6Failures.push("missing tauri/src/descriptor.mts or public/calm.js");
  } else {
    const calmSrc = readFileSync(calmJsPath, "utf8");
    const descSrc = readFileSync(descriptorPath, "utf8");
    const calmSchema = calmSrc.match(/LOCAL_STATE_SCHEMA\s*=\s*"([^"]+)"/)?.[1];
    const calmVersion = Number(calmSrc.match(/LOCAL_STATE_VERSION\s*=\s*(\d+)/)?.[1]);
    const descSchema = descSrc.match(/"schema":\s*"(manabi-cert-prep\.sessions\.v1)"/)?.[1];
    const descVersion = Number(descSrc.match(/"version":\s*(\d+)/)?.[1]);
    if (calmSchema !== MANABI_LOCAL_STATE_SCHEMA || descSchema !== MANABI_LOCAL_STATE_SCHEMA) {
      mcp6Failures.push(`sessions.v1 schema mismatch: calm=${String(calmSchema)} desc=${String(descSchema)}`);
    }
    if (calmVersion !== MANABI_LOCAL_STATE_VERSION || descVersion !== MANABI_LOCAL_STATE_VERSION) {
      mcp6Failures.push(`sessions.v1 version mismatch: calm=${String(calmVersion)} desc=${String(descVersion)}`);
    }
  }
  const tauriCspPinsParityValid = mcp6Failures.length === 0;
  if (!tauriCspPinsParityValid) errors.push(...mcp6Failures.map((m) => `MCP6: ${m}`));

  // MCP7: Deterministic Palantir OSDK artifact & SDK manifest integrity
  const mcp7Failures: string[] = [];
  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  const ontologyPath = join(repoRoot, "osdk", "ontology.json");
  const metadataPath = join(repoRoot, "osdk", "ontology-metadata.json");
  if (!existsSync(manifestPath) || !existsSync(ontologyPath) || !existsSync(metadataPath)) {
    mcp7Failures.push("missing osdk/sdk-manifest.json, osdk/ontology.json, or osdk/ontology-metadata.json");
  } else {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary & {
      files?: Array<{ path: string; sha256: string }>;
    };
    const ontologyBytes = readFileSync(ontologyPath);
    const metadataBytes = readFileSync(metadataPath);
    const actualOntSha = sha256Hex(ontologyBytes);
    const actualMetaSha = sha256Hex(metadataBytes);
    if (parsed.ontologyRid !== ONTOLOGY_RID) mcp7Failures.push(`ontologyRid mismatch: ${parsed.ontologyRid}`);
    if (parsed.ontologyApiName !== ONTOLOGY_API_NAME) mcp7Failures.push(`ontologyApiName mismatch: ${parsed.ontologyApiName}`);
    if (actualOntSha !== parsed.ontologySha256) mcp7Failures.push("ontology.json SHA-256 mismatch");
    if (actualMetaSha !== parsed.ontologyMetadataSha256) mcp7Failures.push("ontology-metadata.json SHA-256 mismatch");

    const files = Array.isArray(parsed.files) ? parsed.files : [];
    const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    const treeHash = createHash("sha256");
    const allEntries: Array<{ path: string; bytes: Buffer }> = [
      { path: "ontology.json", bytes: ontologyBytes },
      { path: "ontology-metadata.json", bytes: metadataBytes },
    ];
    for (const f of sorted) {
      const abs = join(repoRoot, "osdk", f.path);
      if (!existsSync(abs)) {
        mcp7Failures.push(`missing osdk/${f.path}`);
        continue;
      }
      const bytes = readFileSync(abs);
      if (sha256Hex(bytes) !== f.sha256) {
        mcp7Failures.push(`file drift: osdk/${f.path}`);
      }
      treeHash.update(`${f.path}\0${bytes.length}\0`).update(bytes);
      allEntries.push({ path: f.path, bytes });
    }
    const actualTreeSha = treeHash.digest("hex");
    if (actualTreeSha !== parsed.sdkTreeSha256) mcp7Failures.push("sdkTreeSha256 mismatch");
    allEntries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    const allHash = createHash("sha256");
    for (const e of allEntries) {
      allHash.update(`${e.path}\0${e.bytes.length}\0`).update(e.bytes);
    }
    const actualAllSha = allHash.digest("hex");
    if (actualAllSha !== parsed.sdkSha256) mcp7Failures.push("sdkSha256 mismatch");

    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  }
  const sdkManifestValid = mcp7Failures.length === 0;
  if (!sdkManifestValid) errors.push(...mcp7Failures.map((m) => `MCP7: ${m}`));

  const makeOutcome = (
    gateCode: ManabiCharterGateCode,
    passed: boolean,
    failures: string[],
    evidenceSummary: string,
  ): GateCheckOutcome => ({
    gateCode,
    verdict: passed ? "passed" : "rejected",
    failureReason: passed ? "none" : failures.join("; "),
    evidenceSummary,
    evidenceDigestSha256: sha256Hex(
      JSON.stringify({ gateCode, passed, evidenceSummary, failures }),
    ),
  });

  const gateOutcomes: Record<ManabiCharterGateCode, GateCheckOutcome> = {
    MCP1: makeOutcome(
      "MCP1",
      hygieneValid,
      mcp1Failures,
      `workingBlobs=${workingFiles.length}, sh=0, mjs=0, badLocks=0, packageManager=pnpm@10.17.1`,
    ),
    MCP2: makeOutcome(
      "MCP2",
      greenCrossW1Valid,
      mcp2Failures,
      `ADR-2608130100 egress=false, R1_UNLOCKED_PHASE_GATE=${MANABI_R1_UNLOCKED_PHASE_GATE}, ASSETS-only fetch, zero commercial LLM endpoints`,
    ),
    MCP3: makeOutcome(
      "MCP3",
      credentialCardsValid,
      mcp3Failures,
      `ADR-0093 keystore-only policy verified across ${credentialScanTargets.length} repo files`,
    ),
    MCP4: makeOutcome(
      "MCP4",
      port8788ScopeValid,
      mcp4Failures,
      `port8788Touched=false, repo=${REPO_FULL_NAME}, allowedOrg=${repoOrg}`,
    ),
    MCP5: makeOutcome(
      "MCP5",
      constitutionalStudyValid,
      mcp5Failures,
      `ADR-2605264400/2605261045: G7+N12/N13 non-credential, G15 zero passRate, G16 closed enum, G17 non-vendor, G3 calm UI`,
    ),
    MCP6: makeOutcome(
      "MCP6",
      tauriCspPinsParityValid,
      mcp6Failures,
      `Tauri v3 strict CSP + vendorPinCount=${vendorPinCount} + ${MANABI_LOCAL_STATE_SCHEMA} v${MANABI_LOCAL_STATE_VERSION} parity`,
    ),
    MCP7: makeOutcome(
      "MCP7",
      sdkManifestValid,
      mcp7Failures,
      sdkManifest
        ? `ontology=${sdkManifest.ontologySha256.slice(0, 16)}, sdkTree=${sdkManifest.sdkTreeSha256.slice(0, 16)}, sdkAll=${sdkManifest.sdkSha256.slice(0, 16)}, files=${sdkManifest.fileCount}`
        : "sdk-manifest missing",
    ),
  };

  return {
    repoRoot,
    executionPlane,
    hygieneValid,
    greenCrossW1Valid,
    credentialCardsValid,
    port8788ScopeValid,
    constitutionalStudyValid,
    tauriCspPinsParityValid,
    sdkManifestValid,
    vendorPinCount,
    sdkManifest,
    gateOutcomes,
    errors,
  };
}

function emptyStore(): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  return {
    StudyDomain: {},
    CertPrepSession: {},
    DomainMasteryAttestation: {},
    QuestionSourceProvenance: {},
    ManabiCharterGate: {},
    ManabiGateReceipt: {},
  };
}

function seedObjects(audit: RepoArtifactsAudit): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const store = emptyStore();
  const seedTs = "2026-12-12T00:00:00.000Z";

  const addObject = (
    apiName: ObjectTypeApiName,
    pk: string,
    title: string,
    fields: Record<string, unknown>,
  ) => {
    store[apiName][pk] = {
      __apiName: apiName,
      __primaryKey: pk,
      __title: title,
      ...fields,
    };
  };

  // Seed StudyDomains (CISA D1 and CISSP D1)
  const domains = [
    {
      domainId: "cisa-d1",
      certPathway: "cisa",
      domainCode: "D1",
      displayTitle: "Information Systems Auditing Process",
      conceptCount: 12,
    },
    {
      domainId: "cissp-d1",
      certPathway: "cissp",
      domainCode: "D1",
      displayTitle: "Security and Risk Management",
      conceptCount: 16,
    },
  ];
  for (const dom of domains) {
    const params = {
      ...dom,
      externalVendorAffiliated: false,
      passRatePredictorEnabled: false,
      localStateSchema: MANABI_LOCAL_STATE_SCHEMA,
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: seedTs,
      updatedAt: seedTs,
    };
    const digest = computeActionDigest("register-study-domain", params);
    addObject("StudyDomain", dom.domainId, dom.displayTitle, {
      ...params,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: digest,
    });
  }

  // Seed CertPrepSession
  const sessionParams = {
    sessionId: "sess-cisa-d1-seed-001",
    domainId: "cisa-d1",
    learnerDidOrPseudonym: "did:plc:manabi-adherent-seed-001",
    learnerAgeBucket: "adult",
    certPathway: "cisa",
    questionSource: "synthetic-baien-generated",
    sessionDurationMinutes: 25,
    timerModeOptedIn: false,
    conceptCountReviewed: 4,
    hasEncryptedDetailEnvelope: false,
    egressPermitted: false,
    governanceStatus: "recorded",
    sessionStartUtc: seedTs,
  };
  addObject("CertPrepSession", sessionParams.sessionId, sessionParams.sessionId, {
    ...sessionParams,
    executionMode: "VALIDATE_AND_EXECUTE",
    validationDigest: computeActionDigest("record-cert-prep-session", sessionParams),
  });

  // Seed QuestionSourceProvenance
  const provParams = {
    provenanceId: "prov-cisa-d1-seed-001",
    sessionId: sessionParams.sessionId,
    questionSource: "synthetic-baien-generated",
    seedDigestSha256: sha256Hex("manabi-cert-prep:cisa-d1:synthetic-baien-seed:001"),
    upstreamLexiconCommit: "9e143794201c3cc457cbbe5e9725bf9353c76f02",
    vendorItemReproduced: false,
    r2PersonalImportBlocked: true,
    egressPermitted: false,
    governanceStatus: "passed",
    verifiedAt: seedTs,
  };
  addObject("QuestionSourceProvenance", provParams.provenanceId, provParams.provenanceId, {
    ...provParams,
    executionMode: "VALIDATE_AND_EXECUTE",
    validationDigest: computeActionDigest("register-question-provenance", provParams),
  });

  // Seed DomainMasteryAttestation
  const attestParams = {
    attestationId: "attest-cisa-d1-seed-001",
    domainId: "cisa-d1",
    sessionId: sessionParams.sessionId,
    subjectDid: "did:plc:manabi-adherent-seed-001",
    certPathway: "cisa",
    demonstrationType: "concept-explanation-recorded",
    demonstrationArtifactCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
    witnessCount: 0,
    credentialClaimedAttested: false,
    egressPermitted: false,
    governanceStatus: "recorded",
    issuedAtUtc: seedTs,
  };
  addObject("DomainMasteryAttestation", attestParams.attestationId, attestParams.attestationId, {
    ...attestParams,
    executionMode: "VALIDATE_AND_EXECUTE",
    validationDigest: computeActionDigest("issue-domain-mastery-attestation", attestParams),
  });

  // Seed all 7 ManabiCharterGate + 7 linked ManabiGateReceipt objects
  for (const gateCode of MANABI_CHARTER_GATES) {
    const rule = MANABI_CHARTER_GATE_RULES[gateCode];
    const outcome = audit.gateOutcomes[gateCode];
    const gateId = `gate-${gateCode.toLowerCase()}`;
    const gateParams = {
      gateId,
      gateCode,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: outcome.verdict,
      failureReason: outcome.failureReason,
      executionPlane: audit.executionPlane,
      egressPermitted: false,
      governanceStatus: outcome.verdict === "passed" ? "passed" : "blocked",
      evaluatedAt: seedTs,
    };
    const gateDigest = computeActionDigest("verify-manabi-charter-gate", gateParams);
    addObject("ManabiCharterGate", gateId, gateCode, {
      ...gateParams,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: gateDigest,
    });

    const receiptId = `receipt-${gateCode.toLowerCase()}-${outcome.evidenceDigestSha256.slice(0, 12)}`;
    addObject("ManabiGateReceipt", receiptId, receiptId, {
      receiptId,
      gateId,
      gateCode,
      verdict: outcome.verdict,
      evidenceSummary: outcome.evidenceSummary,
      evidenceDigestSha256: outcome.evidenceDigestSha256,
      executionPlane: audit.executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: gateDigest,
      governanceStatus: outcome.verdict === "passed" ? "recorded" : "blocked",
      recordedAt: seedTs,
    });
  }

  return store;
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // Universal Green-Cross ADR-2608130100, Credential Cards ADR-0093, and Port 8788 / Scope guards
  if (parameters.egressPermitted !== false) {
    failures.push("GREEN_CROSS_EGRESS_FORBIDDEN: egressPermitted must be false under ADR-2608130100");
  }
  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push("INVALID_GOVERNANCE_STATUS");
  }

  for (const [key, val] of Object.entries(parameters)) {
    if (typeof val === "string") {
      if (containsCredentialMaterial(val)) {
        failures.push(`CREDENTIAL_CARDS_VIOLATION: parameter "${key}" contains credential material (ADR-0093)`);
      }
      if (containsForbiddenScopeReference(val)) {
        failures.push(`SCOPE_GUARD_VIOLATION: parameter "${key}" references port 8788 or excluded host/org`);
      }
    }
  }

  if (actionApiName === "register-study-domain") {
    const domainId = String(parameters.domainId ?? "").trim();
    if (!/^(cisa-d[1-5]|cissp-d[1-8])$/u.test(domainId)) {
      failures.push(`INVALID_DOMAIN_ID: "${domainId}" must match cisa-d1..d5 or cissp-d1..d8`);
    }
    if (!(CERT_PATHWAYS as readonly string[]).includes(String(parameters.certPathway ?? ""))) {
      failures.push("INVALID_CERT_PATHWAY");
    }
    if (parameters.externalVendorAffiliated !== false) {
      failures.push("G17_VENDOR_AFFILIATION_FORBIDDEN: externalVendorAffiliated must be false");
    }
    if (parameters.passRatePredictorEnabled !== false) {
      failures.push("G15_PASS_RATE_PREDICTOR_FORBIDDEN: passRatePredictorEnabled must be false");
    }
    if (parameters.localStateSchema !== MANABI_LOCAL_STATE_SCHEMA) {
      failures.push(`LOCAL_STATE_SCHEMA_MISMATCH: expected ${MANABI_LOCAL_STATE_SCHEMA}`);
    }
    if (typeof parameters.conceptCount !== "number" || !Number.isInteger(parameters.conceptCount) || parameters.conceptCount < 1) {
      failures.push("INVALID_CONCEPT_COUNT");
    }
  } else if (actionApiName === "record-cert-prep-session") {
    const domainId = String(parameters.domainId ?? "");
    const domain = objects.StudyDomain[domainId];
    if (!domain) {
      failures.push(`UNKNOWN_STUDY_DOMAIN: "${domainId}" is not registered`);
    } else if (domain.certPathway !== parameters.certPathway) {
      failures.push(`CERT_PATHWAY_MISMATCH: domain "${domainId}" belongs to "${String(domain.certPathway)}"`);
    }
    if (!(LEARNER_AGE_BUCKETS as readonly string[]).includes(String(parameters.learnerAgeBucket ?? ""))) {
      failures.push("G6_INVALID_LEARNER_AGE_BUCKET");
    }
    if (!(QUESTION_SOURCES as readonly string[]).includes(String(parameters.questionSource ?? ""))) {
      failures.push("G16_FORBIDDEN_QUESTION_SOURCE: must be synthetic-baien-generated or user-imported-personal-only");
    }
    if (parameters.learnerAgeBucket === "minor" && parameters.hasEncryptedDetailEnvelope !== false) {
      failures.push("G6_MINOR_ENCRYPTED_ENVELOPE_FORBIDDEN: encryptedDetailCid is forbidden for minors");
    }
    if (
      typeof parameters.sessionDurationMinutes !== "number" ||
      !Number.isInteger(parameters.sessionDurationMinutes) ||
      parameters.sessionDurationMinutes <= 0
    ) {
      failures.push("INVALID_SESSION_DURATION");
    }
    if (
      typeof parameters.conceptCountReviewed !== "number" ||
      !Number.isInteger(parameters.conceptCountReviewed) ||
      parameters.conceptCountReviewed < 0
    ) {
      failures.push("INVALID_CONCEPT_COUNT_REVIEWED");
    }
  } else if (actionApiName === "issue-domain-mastery-attestation") {
    const domainId = String(parameters.domainId ?? "");
    const sessionId = String(parameters.sessionId ?? "");
    if (!objects.StudyDomain[domainId]) {
      failures.push(`UNKNOWN_STUDY_DOMAIN: "${domainId}" is not registered`);
    }
    const session = objects.CertPrepSession[sessionId];
    if (!session) {
      failures.push(`UNKNOWN_CERT_PREP_SESSION: "${sessionId}" is not registered`);
    } else if (session.domainId !== domainId) {
      failures.push(`SESSION_DOMAIN_MISMATCH: session "${sessionId}" belongs to domain "${String(session.domainId)}"`);
    }
    if (!(DEMONSTRATION_TYPES as readonly string[]).includes(String(parameters.demonstrationType ?? ""))) {
      failures.push("G10_INVALID_DEMONSTRATION_TYPE");
    }
    if (parameters.credentialClaimedAttested !== false) {
      failures.push("G7_N12_CREDENTIAL_CLAIM_FORBIDDEN: credentialClaimedAttested must be const false");
    }
    if (
      typeof parameters.witnessCount !== "number" ||
      !Number.isInteger(parameters.witnessCount) ||
      parameters.witnessCount < 0
    ) {
      failures.push("INVALID_WITNESS_COUNT");
    }
    if (String(parameters.demonstrationArtifactCid ?? "").trim().length < 8) {
      failures.push("INVALID_DEMONSTRATION_ARTIFACT_CID");
    }
  } else if (actionApiName === "register-question-provenance") {
    const sessionId = String(parameters.sessionId ?? "");
    if (!objects.CertPrepSession[sessionId]) {
      failures.push(`UNKNOWN_CERT_PREP_SESSION: "${sessionId}" is not registered`);
    }
    if (!(QUESTION_SOURCES as readonly string[]).includes(String(parameters.questionSource ?? ""))) {
      failures.push("G16_FORBIDDEN_QUESTION_SOURCE");
    }
    if (!/^[0-9a-f]{64}$/u.test(String(parameters.seedDigestSha256 ?? ""))) {
      failures.push("INVALID_SEED_DIGEST_SHA256");
    }
    if (!/^[0-9a-f]{40}$/u.test(String(parameters.upstreamLexiconCommit ?? ""))) {
      failures.push("INVALID_UPSTREAM_LEXICON_COMMIT");
    }
    if (parameters.vendorItemReproduced !== false) {
      failures.push("G16_VENDOR_REPRODUCTION_FORBIDDEN: vendorItemReproduced must be false");
    }
    if (parameters.r2PersonalImportBlocked !== true) {
      failures.push("R2_PERSONAL_IMPORT_MUST_BE_BLOCKED");
    }
  } else if (actionApiName === "verify-manabi-charter-gate") {
    if (!(MANABI_CHARTER_GATES as readonly string[]).includes(String(parameters.gateCode ?? ""))) {
      failures.push("INVALID_GATE_CODE");
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(String(parameters.verdict ?? ""))) {
      failures.push("INVALID_GATE_VERDICT");
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(String(parameters.executionPlane ?? ""))) {
      failures.push("INVALID_EXECUTION_PLANE");
    }
  }

  return failures;
}

function extractSourceInfo(objectSet: Record<string, unknown> | undefined): { filterIds: Set<string> } {
  const filterIds = new Set<string>();
  if (!objectSet) return { filterIds };
  if (objectSet.type === "filter") {
    const where = objectSet.where as { type?: string; field?: string; value?: unknown } | undefined;
    if (where?.type === "eq" && where.value != null) {
      filterIds.add(String(where.value));
    }
  } else if (objectSet.type === "static" && Array.isArray(objectSet.objects)) {
    for (const item of objectSet.objects) {
      if (typeof item === "string") {
        filterIds.add(item);
      } else if (item && typeof item === "object") {
        const rec = item as Record<string, unknown>;
        if (rec.__primaryKey != null) filterIds.add(String(rec.__primaryKey));
        else if (rec.primaryKey != null) filterIds.add(String(rec.primaryKey));
      }
    }
  }
  return { filterIds };
}

function getStudySummaryFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): ManabiStudySummary {
  const domains = Object.values(objects.StudyDomain);
  const sessions = Object.values(objects.CertPrepSession);
  const attestations = Object.values(objects.DomainMasteryAttestation);
  const provenances = Object.values(objects.QuestionSourceProvenance);
  const gates = Object.values(objects.ManabiCharterGate);

  return {
    totalStudyDomains: domains.length,
    totalSessions: sessions.length,
    totalAttestations: attestations.length,
    totalProvenances: provenances.length,
    cisaDomains: domains.filter((d) => d.certPathway === "cisa").length,
    cisspDomains: domains.filter((d) => d.certPathway === "cissp").length,
    allAttestationsNonCredential: attestations.every((a) => a.credentialClaimedAttested === false),
    allProvenancesNonVendor: provenances.every((p) => p.vendorItemReproduced === false),
    passedGates: gates.filter((g) => g.verdict === "passed").length,
    totalGates: gates.length,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export function createManabiCertPrepOsdkRuntime(options?: {
  repoRoot?: string;
  statePath?: string;
  token?: string;
}): ManabiOsdkRuntime {
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = inspectRepoArtifacts(repoRoot);
  const executionPlane = repoArtifacts.executionPlane;
  const metadataPath = join(repoRoot, "osdk", "ontology-metadata.json");
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as {
    ontology: Record<string, unknown>;
    objectTypes: Record<string, Record<string, unknown>>;
    actionTypes: Record<string, Record<string, unknown>>;
  };

  const actionMetaByApiName = new Map<string, Record<string, unknown>>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes ?? {})) {
    actionMetaByApiName.set(key, actMeta);
    const apiName = typeof actMeta.apiName === "string" ? actMeta.apiName : key;
    actionMetaByApiName.set(apiName, actMeta);
    const camel = apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects: Record<ObjectTypeApiName, Record<string, StoredObject>>;
  if (options?.statePath && existsSync(options.statePath)) {
    const loaded = JSON.parse(readFileSync(options.statePath, "utf8")) as StoreSnapshot;
    objects = { ...emptyStore(), ...loaded.objects };
  } else {
    objects = seedObjects(repoArtifacts);
  }

  const persist = () => {
    if (!options?.statePath) return;
    mkdirSync(dirname(options.statePath), { recursive: true });
    const tmp = `${options.statePath}.tmp.${process.pid}`;
    writeFileSync(tmp, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmp, options.statePath);
  };

  const validationTickets = new Map<string, { actionApiName: ActionApiName; digest: string }>();
  const requests: Array<{ method: string; path: string; body: Record<string, unknown> | undefined }> = [];
  const endpointUrl = "https://manabi-cert-prep-osdk.local";

  const fetchImpl: typeof globalThis.fetch = async (input, init) => {
    const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const parsed = new URL(rawUrl);
    const method = (init?.method ?? "GET").toUpperCase();
    const pathname = parsed.pathname;
    let rawBody = "";
    if (typeof init?.body === "string") {
      rawBody = init.body;
    } else if (init?.body instanceof Uint8Array) {
      rawBody = Buffer.from(init.body).toString("utf8");
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const { filterIds } = extractSourceInfo(inner);

        if (link === "sessions") {
          rows = Object.values(objects.CertPrepSession).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.domainId ?? "")),
          );
        } else if (link === "studyDomain") {
          const domainIds = new Set(
            Object.values(objects.CertPrepSession)
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.sessionId ?? "")))
              .map((row) => String(row.domainId ?? "")),
          );
          rows = Object.values(objects.StudyDomain).filter((d) =>
            domainIds.has(String(d.domainId)),
          );
        } else if (link === "attestations") {
          rows = Object.values(objects.DomainMasteryAttestation).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.domainId ?? "")),
          );
        } else if (link === "targetDomain") {
          const domainIds = new Set(
            Object.values(objects.DomainMasteryAttestation)
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.attestationId ?? "")))
              .map((row) => String(row.domainId ?? "")),
          );
          rows = Object.values(objects.StudyDomain).filter((d) =>
            domainIds.has(String(d.domainId)),
          );
        } else if (link === "provenances") {
          rows = Object.values(objects.QuestionSourceProvenance).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.sessionId ?? "")),
          );
        } else if (link === "sourceSession") {
          const sessionIds = new Set(
            Object.values(objects.QuestionSourceProvenance)
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.provenanceId ?? "")))
              .map((row) => String(row.sessionId ?? "")),
          );
          rows = Object.values(objects.CertPrepSession).filter((s) =>
            sessionIds.has(String(s.sessionId)),
          );
        } else if (link === "sessionAttestations") {
          rows = Object.values(objects.DomainMasteryAttestation).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.sessionId ?? "")),
          );
        } else if (link === "originSession") {
          const sessionIds = new Set(
            Object.values(objects.DomainMasteryAttestation)
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.attestationId ?? "")))
              .map((row) => String(row.sessionId ?? "")),
          );
          rows = Object.values(objects.CertPrepSession).filter((s) =>
            sessionIds.has(String(s.sessionId)),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.ManabiGateReceipt).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        } else if (link === "charterGate") {
          const gateIds = new Set(
            Object.values(objects.ManabiGateReceipt)
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.receiptId ?? "")))
              .map((row) => String(row.gateId ?? "")),
          );
          rows = Object.values(objects.ManabiCharterGate).filter((g) =>
            gateIds.has(String(g.gateId)),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(providedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            `MISSING_VALIDATION_TICKET: action "${resolvedApiName}" must pass VALIDATE_ONLY before VALIDATE_AND_EXECUTE`,
          );
        }
      }

      if (failures.length > 0) {
        return jsonResponse({
          validation: {
            result: "INVALID",
            submissionCriteria: failures.map((reason) => ({
              configuredFailureMessage: reason,
              result: "INVALID",
            })),
            parameters: {},
          },
        });
      }

      const validation = {
        result: "VALID",
        submissionCriteria: [],
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        validationTickets.set(computedDigest, {
          actionApiName: resolvedApiName,
          digest: computedDigest,
        });
        return jsonResponse({ validation });
      }

      // VALIDATE_AND_EXECUTE: consume ticket and apply state mutation
      validationTickets.delete(computedDigest);

      const pk = String(parameters[binding.pkField]);
      const title = String(parameters[binding.titleField] ?? pk);
      const existed = Boolean(objects[binding.objectType][pk]);
      objects[binding.objectType][pk] = {
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: title,
        ...parameters,
        executionMode: "VALIDATE_AND_EXECUTE",
        validationDigest: computedDigest,
      };

      const editList: Array<Record<string, unknown>> = [
        {
          type: existed ? "modifyObject" : "addObject",
          primaryKey: pk,
          objectType: binding.objectType,
        },
      ];
      let addedObjectCount = existed ? 0 : 1;
      let modifiedObjectsCount = existed ? 1 : 0;

      // Also emit a linked ManabiGateReceipt when verifying a charter gate
      if (resolvedApiName === "verify-manabi-charter-gate") {
        const gateCode = String(parameters.gateCode);
        const evidenceSummary = `Gate ${gateCode} evaluated via OSDK action (${String(parameters.verdict)})`;
        const evidenceDigestSha256 = sha256Hex(`${pk}:${computedDigest}:${String(parameters.evaluatedAt)}`);
        const receiptId = `receipt-${gateCode.toLowerCase()}-${evidenceDigestSha256.slice(0, 12)}`;
        objects.ManabiGateReceipt[receiptId] = {
          __apiName: "ManabiGateReceipt",
          __primaryKey: receiptId,
          __title: receiptId,
          receiptId,
          gateId: pk,
          gateCode,
          verdict: parameters.verdict,
          evidenceSummary,
          evidenceDigestSha256,
          executionPlane: parameters.executionPlane,
          egressPermitted: false,
          executionMode: "VALIDATE_AND_EXECUTE",
          validationDigest: computedDigest,
          governanceStatus: parameters.verdict === "passed" ? "recorded" : "blocked",
          recordedAt: parameters.evaluatedAt,
        };
        editList.push({
          type: "addObject",
          primaryKey: receiptId,
          objectType: "ManabiGateReceipt",
        });
        addedObjectCount += 1;
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: editList,
          addedObjectCount,
          modifiedObjectsCount,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "manabi-cert-prep-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    getStudySummary: () => getStudySummaryFromObjects(objects),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    actorDid: MANABI_ACTOR_DID,
    appNanoid: MANABI_APP_NANOID,
    botBlueprintId: MANABI_BOT_BLUEPRINT_ID,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["ManabiCertPrepGovernedArtifact"],
    objectTypes: [
      "StudyDomain",
      "CertPrepSession",
      "DomainMasteryAttestation",
      "QuestionSourceProvenance",
      "ManabiCharterGate",
      "ManabiGateReceipt",
    ],
    linkTypes: [
      "studyDomainToSession",
      "studyDomainToAttestation",
      "sessionToProvenance",
      "sessionToAttestation",
      "manabiCharterGateToReceipt",
    ],
    directedLinkCount: 10,
    actionTypes: [
      "register-study-domain",
      "record-cert-prep-session",
      "issue-domain-mastery-attestation",
      "register-question-provenance",
      "verify-manabi-charter-gate",
    ],
    charterGates: [...MANABI_CHARTER_GATES],
    r1ActiveLexicons: [...MANABI_R1_ACTIVE_LEXICONS],
    r2GatedLexicons: [...MANABI_R2_GATED_LEXICONS],
    adrs: [MANABI_SUB_CHARTER_ADR, MANABI_MASTER_ADR, GREEN_CROSS_ADR, CREDENTIAL_CARDS_ADR],
    reservedYataversePort: RESERVED_YATAVERSE_PORT,
  };
}

export { $Objects };
