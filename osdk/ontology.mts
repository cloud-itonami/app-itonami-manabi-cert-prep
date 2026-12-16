import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objStudyDomain = defineObject({
  apiName: "StudyDomain",
  displayName: "Study Domain",
  pluralDisplayName: "Study Domains",
  description: "A registered knowledge domain (e.g., CISA, CISSP) that an adherent may pursue for study.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    domainCode: str(),
    domainLabel: str(),
    charterGateStatus: str(),
    registrationTimestamp: ts(),
    isActive: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCertPrepSession = defineObject({
  apiName: "CertPrepSession",
  displayName: "Cert Prep Session",
  pluralDisplayName: "Cert Prep Sessions",
  description: "A recorded study session by an adherent within a specific domain, tracking engagement and progress.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    sessionTimestamp: ts(),
    durationMinutes: int(),
    statusLabel: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDomainMasteryAttestation = defineObject({
  apiName: "DomainMasteryAttestation",
  displayName: "Domain Mastery Attestation",
  pluralDisplayName: "Domain Mastery Attestations",
  description: "An attestation record documenting demonstrated mastery of a study domain by an adherent.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    demonstrationType: str(),
    attestationTimestamp: ts(),
    isVerified: bool(),
    learnerAgeBucket: str(),
    provenanceDigest: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objManabiCharterGate = defineObject({
  apiName: "ManabiCharterGate",
  displayName: "Manabi Charter Gate",
  pluralDisplayName: "Manabi Charter Gates",
  description: "A governance gate derived from the manabi master charter, enforcing negative-space constraints and sub-charter compliance.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gateCode: str(),
    gateVerdict: str(),
    evaluationTimestamp: ts(),
    isBlocking: bool(),
    charterReference: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objQuestionSourceProvenance = defineObject({
  apiName: "QuestionSourceProvenance",
  displayName: "Question Source Provenance",
  pluralDisplayName: "Question Source Provenances",
  description: "Provenance record for a study question, enforcing closed-enum source validation per G16.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    questionSource: str(),
    registrationTimestamp: ts(),
    isValidSource: bool(),
    importMethod: str(),
    provenanceChainDepth: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objManabiGateReceipt = defineObject({
  apiName: "ManabiGateReceipt",
  displayName: "Manabi Gate Receipt",
  pluralDisplayName: "Manabi Gate Receipts",
  description: "An immutable receipt documenting the outcome of a charter gate evaluation for audit trail purposes.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    receiptTimestamp: ts(),
    gateVerdict: str(),
    isImmutable: bool(),
    evidenceDigest: str(),
    executionPlane: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkDomainHasSession = defineLink({
  apiName: "domainHasSession",
  one: {
    object: objStudyDomain,
    metadata: {
      apiName: "sessions",
      displayName: "sessions",
      pluralDisplayName: "sessions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCertPrepSession,
    metadata: {
      apiName: "domain",
      displayName: "domain",
      pluralDisplayName: "domain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDomainHasAttestation = defineLink({
  apiName: "domainHasAttestation",
  one: {
    object: objStudyDomain,
    metadata: {
      apiName: "attestations",
      displayName: "attestations",
      pluralDisplayName: "attestations",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDomainMasteryAttestation,
    metadata: {
      apiName: "domain",
      displayName: "domain",
      pluralDisplayName: "domain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkSessionTriggeredGate = defineLink({
  apiName: "sessionTriggeredGate",
  one: {
    object: objCertPrepSession,
    metadata: {
      apiName: "triggeredGates",
      displayName: "triggeredGates",
      pluralDisplayName: "triggeredGates",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objManabiCharterGate,
    metadata: {
      apiName: "session",
      displayName: "session",
      pluralDisplayName: "session",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkGateProducedReceipt = defineLink({
  apiName: "gateProducedReceipt",
  one: {
    object: objManabiCharterGate,
    metadata: {
      apiName: "receipts",
      displayName: "receipts",
      pluralDisplayName: "receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objManabiGateReceipt,
    metadata: {
      apiName: "gate",
      displayName: "gate",
      pluralDisplayName: "gate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkSessionReferencedProvenance = defineLink({
  apiName: "sessionReferencedProvenance",
  one: {
    object: objCertPrepSession,
    metadata: {
      apiName: "referencedProvenances",
      displayName: "referencedProvenances",
      pluralDisplayName: "referencedProvenances",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objQuestionSourceProvenance,
    metadata: {
      apiName: "session",
      displayName: "session",
      pluralDisplayName: "session",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "manabiCertPrepOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "manabiCertPrepOntologyGovernedRecords",
      displayName: "manabiCertPrepOntologyGovernedRecords",
      pluralDisplayName: "manabiCertPrepOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objStudyDomain,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "manabiCertPrepOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "manabiCertPrepOntologyDomainItems",
      displayName: "manabiCertPrepOntologyDomainItems",
      pluralDisplayName: "manabiCertPrepOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objStudyDomain,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterStudyDomain = defineCreateObjectAction({
  objectType: objStudyDomain,
  apiName: "register-study-domain",
  displayName: "Register Study Domain",
  description: "Registers a new knowledge domain (CISA or CISSP) for adherent study tracking.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    domainCode: reqStr(),
    domainLabel: reqStr(),
    charterGateStatus: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordCertPrepSession = defineCreateObjectAction({
  objectType: objCertPrepSession,
  apiName: "record-cert-prep-session",
  displayName: "Record Cert Prep Session",
  description: "Records a study session with validation digest and governance status tracking.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    sessionTimestamp: reqTs(),
    durationMinutes: reqInt(),
    statusLabel: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionIssueDomainMasteryAttestation = defineCreateObjectAction({
  objectType: objDomainMasteryAttestation,
  apiName: "issue-domain-mastery-attestation",
  displayName: "Issue Domain Mastery Attestation",
  description: "Issues a mastery attestation for a domain with provenance chain verification.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    demonstrationType: reqStr(),
    attestationTimestamp: reqTs(),
    isVerified: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyManabiCharterGate = defineCreateObjectAction({
  objectType: objManabiCharterGate,
  apiName: "verify-manabi-charter-gate",
  displayName: "Verify Manabi Charter Gate",
  description: "Evaluates a charter gate against sub-charter constraints and records verdict.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    gateCode: reqStr(),
    gateVerdict: reqStr(),
    evaluationTimestamp: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRegisterQuestionProvenance = defineCreateObjectAction({
  objectType: objQuestionSourceProvenance,
  apiName: "register-question-provenance",
  displayName: "Register Question Provenance",
  description: "Registers provenance for a study question source with G16 closed-enum validation.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    questionSource: reqStr(),
    registrationTimestamp: reqTs(),
    isValidSource: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
