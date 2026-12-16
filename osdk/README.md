<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-manabi-cert-prep — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-manabi-cert-prep-v1`
- **Display Name**: Manabi Cert Prep Domain Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `manabiCertPrepOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `manabiCertPrepOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 6 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `StudyDomain` (PK: `entityId`) — A registered knowledge domain (e.g., CISA, CISSP) that an adherent may pursue for study.
- `CertPrepSession` (PK: `entityId`) — A recorded study session by an adherent within a specific domain, tracking engagement and progress.
- `DomainMasteryAttestation` (PK: `entityId`) — An attestation record documenting demonstrated mastery of a study domain by an adherent.
- `ManabiCharterGate` (PK: `entityId`) — A governance gate derived from the manabi master charter, enforcing negative-space constraints and sub-charter compliance.
- `QuestionSourceProvenance` (PK: `entityId`) — Provenance record for a study question, enforcing closed-enum source validation per G16.
- `ManabiGateReceipt` (PK: `entityId`) — An immutable receipt documenting the outcome of a charter gate evaluation for audit trail purposes.
