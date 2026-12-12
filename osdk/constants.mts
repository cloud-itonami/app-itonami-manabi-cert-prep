export const REPO_FULL_NAME = "cloud-itonami/app-itonami-manabi-cert-prep" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-manabi-cert-prep-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.manabiCertPrep" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiManabiCertPrep" as const;
export const ONTOLOGY_DISPLAY_NAME = "Manabi Cert Prep Governed Study Ontology" as const;

export const MANABI_ACTOR_DID = "did:web:manabi-cert-prep.itonami.app" as const;
export const MANABI_APP_NANOID = "mncprp01" as const;
export const MANABI_LOCAL_STATE_SCHEMA = "manabi-cert-prep.sessions.v1" as const;
export const MANABI_LOCAL_STATE_VERSION = 1 as const;
export const MANABI_R1_UNLOCKED_PHASE_GATE = "ratified" as const;
export const MANABI_BOT_BLUEPRINT_ID = "cloud-itonami-8569" as const;
export const MANABI_BOTS_ORIGIN = "https://bots.itonami.cloud" as const;

export const MANABI_R1_ACTIVE_LEXICONS = [
  "com.etzhayyim.manabi.certPrepSession",
  "com.etzhayyim.manabi.domainMasteryAttestation",
] as const;

export const MANABI_R2_GATED_LEXICONS = [
  "com.etzhayyim.manabi.personalMaterialImport",
] as const;

export const CERT_PATHWAYS = ["cisa", "cissp"] as const;
export type CertPathway = (typeof CERT_PATHWAYS)[number];

export const LEARNER_AGE_BUCKETS = ["minor", "adult"] as const;
export type LearnerAgeBucket = (typeof LEARNER_AGE_BUCKETS)[number];

export const QUESTION_SOURCES = [
  "synthetic-baien-generated",
  "user-imported-personal-only",
] as const;
export type QuestionSource = (typeof QUESTION_SOURCES)[number];

export const DEMONSTRATION_TYPES = [
  "concept-explanation-recorded",
  "scenario-walkthrough-recorded",
  "peer-discussion-witnessed",
  "self-paced-question-set-completed",
] as const;
export type DemonstrationType = (typeof DEMONSTRATION_TYPES)[number];

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const MANABI_SUB_CHARTER_ADR = "ADR-2605264400" as const;
export const MANABI_MASTER_ADR = "ADR-2605261045" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  manabiSubCharterAdr: MANABI_SUB_CHARTER_ADR,
  manabiMasterAdr: MANABI_MASTER_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const MANABI_CHARTER_GATES = [
  "MCP1",
  "MCP2",
  "MCP3",
  "MCP4",
  "MCP5",
  "MCP6",
  "MCP7",
] as const;
export type ManabiCharterGateCode = (typeof MANABI_CHARTER_GATES)[number];

export const MANABI_CHARTER_GATE_RULES: Record<
  ManabiCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  MCP1: {
    title: "Zero-.sh/.mjs & pnpm@10.17.1 Lockfile Hygiene",
    adr: "AWAI-4352",
    invariant:
      "Zero tracked .sh or .mjs files, zero forbidden legacy lockfiles, packageManager pinned to pnpm@10.17.1 across root/osdk/tauri, single root pnpm-lock.yaml present, and osdk/sdk/dist excluded from version control.",
  },
  MCP2: {
    title: "Green-Cross Security Fail-Closed Egress Off & W1 No-LLM Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "ADR-2608130100 fail-closed egressPermitted=false, src/app.ts performs ASSETS-only fetch with fail-closed R1_UNLOCKED_PHASE_GATE='ratified' and R2 personalMaterialImport unconditionally locked, and zero commercial LLM endpoints exist.",
  },
  MCP3: {
    title: "Credential Cards Keystore-Only Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "ADR-0093 keystore-only policy: secrets, API keys, private keys, tokens, and passphrases never appear in OSDK objects, action parameters, prompts, receipts, or local UI state.",
  },
  MCP4: {
    title: "Port 8788 Yataverse OSDK Server Isolation & Owned-Org Scope Guard",
    adr: "AWAI-4352",
    invariant:
      "Reserved Yataverse OSDK port 8788 is never contacted or bound (port8788Touched=false), and *.gftd.* hosts and excluded orgs/repos fail closed.",
  },
  MCP5: {
    title: "ADR-2605264400 / ADR-2605261045 Constitutional Study Invariants",
    adr: MANABI_SUB_CHARTER_ADR,
    invariant:
      "G7+N12/N13 non-credential (credentialClaimedAttested const false), G15 no pass-rate predictor fields, G16 closed-enum questionSource (synthetic-baien-generated | user-imported-personal-only), G17 zero exam-vendor affiliation, and G3 zero addiction UX tokens.",
  },
  MCP6: {
    title: "Tauri v3 Host Strict CSP, Vendor PINS.json & sessions.v1 Schema Parity",
    adr: "ZB12-001",
    invariant:
      "tauri/src-tauri/tauri.conf.json declares strict descriptor-aligned CSP with frame-ancestors 'none', all tauri/vendor/PINS.json SHA-256 digests match, and public/calm.js matches tauri/src/descriptor.mts manabi-cert-prep.sessions.v1 version 1.",
  },
  MCP7: {
    title: "Deterministic Palantir OSDK Artifact & SDK Manifest Integrity",
    adr: "AWAI-4352",
    invariant:
      "Byte-for-byte deterministic osdk/ontology.json, osdk/ontology-metadata.json, osdk/sdk/**, and osdk/sdk-manifest.json (sdkTreeSha256 & sdkSha256) verified across 21mbp Node 24 and Awai VM Linux aarch64.",
  },
};

export const FORBIDDEN_COMMERCIAL_LLM_HOSTS = [
  "api.openai.com",
  "api.anthropic.com",
  "generativelanguage.googleapis.com",
  "bedrock-runtime",
  "aiplatform.googleapis.com",
  "api.cohere.ai",
  "api.mistral.ai",
  "api.together.xyz",
  "api.runpod.io",
  "api.replicate.com",
] as const;

export const FORBIDDEN_CREDENTIAL_PATTERNS: readonly RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/u,
  /\bghp_[A-Za-z0-9]{20,}\b/u,
  /\bAKIA[0-9A-Z]{16}\b/u,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/u,
  /\bBearer\s+[A-Za-z0-9._-]{20,}\b/u,
];
