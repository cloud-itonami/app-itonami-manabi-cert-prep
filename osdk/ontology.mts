import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  CERT_PATHWAYS,
  DEMONSTRATION_TYPES,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  LEARNER_AGE_BUCKETS,
  MANABI_CHARTER_GATES,
  QUESTION_SOURCES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero unreviewed egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

// 1 Interface: ManabiCertPrepGovernedArtifact
export const manabiCertPrepGovernedArtifact = defineInterface({
  apiName: "ManabiCertPrepGovernedArtifact",
  displayName: "Manabi Cert Prep Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-manabi-cert-prep objects governed under charter gates MCP1-MCP7, ADR-2605264400, ADR-2605261045, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: manabiCertPrepGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: StudyDomain
export const studyDomain = defineObject({
  apiName: "StudyDomain",
  displayName: "Study Domain",
  pluralDisplayName: "Study Domains",
  description:
    "Knowledge domain within CISA (D1-D5) or CISSP (D1-D8) Common Body of Knowledge under ADR-2605264400 (G15 no pass-rate predictor, G17 no exam-vendor affiliation).",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "displayTitle",
  implementsInterfaces: interfaceMapping,
  properties: {
    domainId: str(),
    certPathway: str(),
    domainCode: str(),
    displayTitle: str(),
    externalVendorAffiliated: bool(),
    passRatePredictorEnabled: bool(),
    conceptCount: int(),
    localStateSchema: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 2/6: CertPrepSession (com.etzhayyim.manabi.certPrepSession)
export const certPrepSession = defineObject({
  apiName: "CertPrepSession",
  displayName: "Cert Prep Session",
  pluralDisplayName: "Cert Prep Sessions",
  description:
    "Per-session cert_prep attestation aligned with com.etzhayyim.manabi.certPrepSession (G6 learnerAgeBucket, G10 opt-in timer, G15 zero pass-rate fields, G16 closed questionSource enum).",
  primaryKeyPropertyApiName: "sessionId",
  titlePropertyApiName: "sessionId",
  implementsInterfaces: interfaceMapping,
  properties: {
    sessionId: str(),
    domainId: str(),
    learnerDidOrPseudonym: str(),
    learnerAgeBucket: str(),
    certPathway: str(),
    questionSource: str(),
    sessionDurationMinutes: int(),
    timerModeOptedIn: bool(),
    conceptCountReviewed: int(),
    hasEncryptedDetailEnvelope: bool(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    sessionStartUtc: ts(),
  },
});

// 3/6: DomainMasteryAttestation (com.etzhayyim.manabi.domainMasteryAttestation)
export const domainMasteryAttestation = defineObject({
  apiName: "DomainMasteryAttestation",
  displayName: "Domain Mastery Attestation",
  pluralDisplayName: "Domain Mastery Attestations",
  description:
    "Replayable self-paced competence demonstration aligned with com.etzhayyim.manabi.domainMasteryAttestation (G7+N12/N13 credentialClaimedAttested const false).",
  primaryKeyPropertyApiName: "attestationId",
  titlePropertyApiName: "attestationId",
  implementsInterfaces: interfaceMapping,
  properties: {
    attestationId: str(),
    domainId: str(),
    sessionId: str(),
    subjectDid: str(),
    certPathway: str(),
    demonstrationType: str(),
    demonstrationArtifactCid: str(),
    witnessCount: int(),
    credentialClaimedAttested: bool(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    issuedAtUtc: ts(),
  },
});

// 4/6: QuestionSourceProvenance (G16 closed-enum provenance)
export const questionSourceProvenance = defineObject({
  apiName: "QuestionSourceProvenance",
  displayName: "Question Source Provenance",
  pluralDisplayName: "Question Source Provenances",
  description:
    "Deterministic provenance proof for synthetic-baien-generated or user-imported-personal-only items confirming zero official vendor past-question reproduction (G16) and R2 import lock.",
  primaryKeyPropertyApiName: "provenanceId",
  titlePropertyApiName: "provenanceId",
  implementsInterfaces: interfaceMapping,
  properties: {
    provenanceId: str(),
    sessionId: str(),
    questionSource: str(),
    seedDigestSha256: str(),
    upstreamLexiconCommit: str(),
    vendorItemReproduced: bool(),
    r2PersonalImportBlocked: bool(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    verifiedAt: ts(),
  },
});

// 5/6: ManabiCharterGate (MCP1-MCP7)
export const manabiCharterGate = defineObject({
  apiName: "ManabiCharterGate",
  displayName: "Manabi Charter Gate",
  pluralDisplayName: "Manabi Charter Gates",
  description:
    "Programmatic constitutional gate evaluation record (MCP1-MCP7) enforcing zero-.sh/.mjs, Green-Cross W1 boundary, Credential Cards, port 8788 isolation, ADR-2605264400 invariants, Tauri CSP/PINS parity, and deterministic OSDK parity.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: ManabiGateReceipt
export const manabiGateReceipt = defineObject({
  apiName: "ManabiGateReceipt",
  displayName: "Manabi Gate Receipt",
  pluralDisplayName: "Manabi Gate Receipts",
  description:
    "Immutable SHA-256 verification receipt linked to a ManabiCharterGate evaluation across 21mbp Node 24 and Awai VM Linux aarch64.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "receiptId",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    verdict: str(),
    evidenceSummary: str(),
    evidenceDigestSha256: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// 5 LinkTypes (10 directed links)
export const linkStudyDomainToSession = defineLink({
  apiName: "studyDomainToSession",
  one: {
    object: studyDomain,
    metadata: {
      apiName: "sessions",
      displayName: "Cert Prep Session",
      pluralDisplayName: "Cert Prep Sessions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: certPrepSession,
    metadata: {
      apiName: "studyDomain",
      displayName: "Study Domain",
      pluralDisplayName: "Study Domains",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "domainId",
});

export const linkStudyDomainToAttestation = defineLink({
  apiName: "studyDomainToAttestation",
  one: {
    object: studyDomain,
    metadata: {
      apiName: "attestations",
      displayName: "Domain Mastery Attestation",
      pluralDisplayName: "Domain Mastery Attestations",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: domainMasteryAttestation,
    metadata: {
      apiName: "targetDomain",
      displayName: "Target Study Domain",
      pluralDisplayName: "Target Study Domains",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "domainId",
});

export const linkSessionToProvenance = defineLink({
  apiName: "sessionToProvenance",
  one: {
    object: certPrepSession,
    metadata: {
      apiName: "provenances",
      displayName: "Question Source Provenance",
      pluralDisplayName: "Question Source Provenances",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: questionSourceProvenance,
    metadata: {
      apiName: "sourceSession",
      displayName: "Source Cert Prep Session",
      pluralDisplayName: "Source Cert Prep Sessions",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "sessionId",
});

export const linkSessionToAttestation = defineLink({
  apiName: "sessionToAttestation",
  one: {
    object: certPrepSession,
    metadata: {
      apiName: "sessionAttestations",
      displayName: "Session Mastery Attestation",
      pluralDisplayName: "Session Mastery Attestations",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: domainMasteryAttestation,
    metadata: {
      apiName: "originSession",
      displayName: "Origin Cert Prep Session",
      pluralDisplayName: "Origin Cert Prep Sessions",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "sessionId",
});

export const linkManabiCharterGateToReceipt = defineLink({
  apiName: "manabiCharterGateToReceipt",
  one: {
    object: manabiCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Manabi Gate Receipt",
      pluralDisplayName: "Manabi Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: manabiGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Manabi Charter Gate",
      pluralDisplayName: "Manabi Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// 5 ActionTypes (all enforcing VALIDATE_ONLY -> VALIDATE_AND_EXECUTE with SHA-256 ticket binding)
export const actionRegisterStudyDomain = defineCreateObjectAction({
  objectType: studyDomain,
  apiName: "register-study-domain",
  displayName: "Register Study Domain",
  status: "active",
  parameterConfiguration: {
    domainId: requiredStr(),
    certPathway: requiredChoice(CERT_PATHWAYS),
    domainCode: requiredStr(),
    displayTitle: requiredStr(),
    externalVendorAffiliated: requiredBool(),
    passRatePredictorEnabled: requiredBool(),
    conceptCount: requiredInt(),
    localStateSchema: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionRecordCertPrepSession = defineCreateObjectAction({
  objectType: certPrepSession,
  apiName: "record-cert-prep-session",
  displayName: "Record Cert Prep Session",
  status: "active",
  parameterConfiguration: {
    sessionId: requiredStr(),
    domainId: requiredStr(),
    learnerDidOrPseudonym: requiredStr(),
    learnerAgeBucket: requiredChoice(LEARNER_AGE_BUCKETS),
    certPathway: requiredChoice(CERT_PATHWAYS),
    questionSource: requiredChoice(QUESTION_SOURCES),
    sessionDurationMinutes: requiredInt(),
    timerModeOptedIn: requiredBool(),
    conceptCountReviewed: requiredInt(),
    hasEncryptedDetailEnvelope: requiredBool(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    sessionStartUtc: requiredTs(),
  },
});

export const actionIssueDomainMasteryAttestation = defineCreateObjectAction({
  objectType: domainMasteryAttestation,
  apiName: "issue-domain-mastery-attestation",
  displayName: "Issue Domain Mastery Attestation",
  status: "active",
  parameterConfiguration: {
    attestationId: requiredStr(),
    domainId: requiredStr(),
    sessionId: requiredStr(),
    subjectDid: requiredStr(),
    certPathway: requiredChoice(CERT_PATHWAYS),
    demonstrationType: requiredChoice(DEMONSTRATION_TYPES),
    demonstrationArtifactCid: requiredStr(),
    witnessCount: requiredInt(),
    credentialClaimedAttested: requiredBool(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    issuedAtUtc: requiredTs(),
  },
});

export const actionRegisterQuestionProvenance = defineCreateObjectAction({
  objectType: questionSourceProvenance,
  apiName: "register-question-provenance",
  displayName: "Register Question Provenance",
  status: "active",
  parameterConfiguration: {
    provenanceId: requiredStr(),
    sessionId: requiredStr(),
    questionSource: requiredChoice(QUESTION_SOURCES),
    seedDigestSha256: requiredStr(),
    upstreamLexiconCommit: requiredStr(),
    vendorItemReproduced: requiredBool(),
    r2PersonalImportBlocked: requiredBool(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    verifiedAt: requiredTs(),
  },
});

export const actionVerifyManabiCharterGate = defineCreateObjectAction({
  objectType: manabiCharterGate,
  apiName: "verify-manabi-charter-gate",
  displayName: "Verify Manabi Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    gateCode: requiredChoice(MANABI_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});
