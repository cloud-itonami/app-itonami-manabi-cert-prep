export const REPO_FULL_NAME = "cloud-itonami/app-itonami-manabi-cert-prep" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-manabi-cert-prep-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.manabicertprepontology" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiManabiCertPrep" as const;
export const ONTOLOGY_DISPLAY_NAME = "Manabi Cert Prep Domain Ontology" as const;
export const ONTOLOGY_SUMMARY = "Governed ontology for adherent-facing CISA/CISSP knowledge-domain study tracking, charter gate enforcement, and domain mastery attestation within the manabi education tier." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "manabiCertPrepOntologyToRepositoryAnchor",
    "fromObject": "StudyDomain",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "manabiCertPrepOntologyToCanonicalParent",
    "fromObject": "StudyDomain",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 6 as const;
export const SDK_PACKAGE_NAME = "@itonami/manabi-cert-prep-ontology-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "StudyDomain": "entityId",
  "CertPrepSession": "entityId",
  "DomainMasteryAttestation": "entityId",
  "ManabiCharterGate": "entityId",
  "QuestionSourceProvenance": "entityId",
  "ManabiGateReceipt": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "register-study-domain": {
    "objectType": "StudyDomain",
    "primaryKey": "entityId"
  },
  "record-cert-prep-session": {
    "objectType": "CertPrepSession",
    "primaryKey": "entityId"
  },
  "issue-domain-mastery-attestation": {
    "objectType": "DomainMasteryAttestation",
    "primaryKey": "entityId"
  },
  "verify-manabi-charter-gate": {
    "objectType": "ManabiCharterGate",
    "primaryKey": "entityId"
  },
  "register-question-provenance": {
    "objectType": "QuestionSourceProvenance",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
