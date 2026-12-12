import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  MANABI_CHARTER_GATES,
  MANABI_LOCAL_STATE_SCHEMA,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import { runInspect, runValidate } from "./cli.mts";
import {
  computeActionDigest,
  createManabiCertPrepOsdkRuntime,
  getSchemaSummary,
} from "./runtime.mts";
import { $Actions, $Objects } from "./sdk/dist/index.js";

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

test("ontology schema identity and structural counts match specification", () => {
  const schema = getSchemaSummary();
  assert.equal(schema.ontologyRid, ONTOLOGY_RID);
  assert.equal(schema.ontologyNamespace, ONTOLOGY_NAMESPACE);
  assert.equal(schema.ontologyApiName, ONTOLOGY_API_NAME);
  assert.deepEqual(schema.interfaces, ["ManabiCertPrepGovernedArtifact"]);
  assert.equal(schema.objectTypes.length, 6);
  assert.equal(schema.linkTypes.length, 5);
  assert.equal(schema.directedLinkCount, 10);
  assert.equal(schema.actionTypes.length, 5);
  assert.deepEqual(schema.charterGates, [...MANABI_CHARTER_GATES]);
  assert.equal(schema.reservedYataversePort, RESERVED_YATAVERSE_PORT);

  // Structural G15 check: CertPrepSession metadata must define zero pass-rate properties
  const metadata = JSON.parse(
    readFileSync(join(import.meta.dirname, "ontology-metadata.json"), "utf8"),
  ) as {
    objectTypes: Record<string, { objectType: { properties: Record<string, unknown> } }>;
  };
  const sessionProps = metadata.objectTypes.CertPrepSession.objectType.properties;
  for (const forbidden of [
    "passRate",
    "predictedScore",
    "relativeRanking",
    "estimatedPassProbability",
    "cohortPercentile",
  ]) {
    assert.equal(sessionProps[forbidden], undefined, `G15: ${forbidden} must not exist`);
  }
});

test("all 7 charter gates MCP1-MCP7 pass and CLI validate/inspect report ok=true", async () => {
  const val = await runValidate();
  assert.equal(val.ok, true, `validate errors: ${JSON.stringify(val.errors)}`);
  assert.equal(val.counts.manabiCharterGates, 7);
  assert.equal(val.counts.manabiGateReceipts, 7);
  assert.equal(val.repoInvariants.hygieneValid, true);
  assert.equal(val.repoInvariants.greenCrossW1Valid, true);
  assert.equal(val.repoInvariants.credentialCardsValid, true);
  assert.equal(val.repoInvariants.port8788ScopeValid, true);
  assert.equal(val.repoInvariants.constitutionalStudyValid, true);
  assert.equal(val.repoInvariants.tauriCspPinsParityValid, true);
  assert.equal(val.repoInvariants.sdkManifestValid, true);
  assert.equal(val.repoInvariants.allCharterGatesPassed, true);
  assert.equal(val.guardrails.egressPermitted, false);
  assert.equal(val.guardrails.port8788Touched, false);

  const insp = await runInspect();
  assert.equal(insp.ok, true);
  assert.equal(insp.charterGates.length, 7);
});

test("all 10 directed link traversals resolve accurately via @osdk/client", async () => {
  const runtime = createManabiCertPrepOsdkRuntime();

  // 1-2: studyDomainToSession (sessions <-> studyDomain)
  const cisaDomain = await runtime.client($Objects.StudyDomain).fetchOne("cisa-d1");
  const domainSessions = await cisaDomain.$link.sessions.fetchPage();
  assert.equal(domainSessions.data.length, 1);
  assert.equal(domainSessions.data[0].sessionId, "sess-cisa-d1-seed-001");

  const session = await runtime.client($Objects.CertPrepSession).fetchOne("sess-cisa-d1-seed-001");
  const parentDomain = await session.$link.studyDomain.fetchOne();
  assert.equal(parentDomain.domainId, "cisa-d1");

  // 3-4: studyDomainToAttestation (attestations <-> targetDomain)
  const domainAttestations = await cisaDomain.$link.attestations.fetchPage();
  assert.equal(domainAttestations.data.length, 1);
  assert.equal(domainAttestations.data[0].attestationId, "attest-cisa-d1-seed-001");

  const attestation = await runtime
    .client($Objects.DomainMasteryAttestation)
    .fetchOne("attest-cisa-d1-seed-001");
  const targetDomain = await attestation.$link.targetDomain.fetchOne();
  assert.equal(targetDomain.domainId, "cisa-d1");

  // 5-6: sessionToProvenance (provenances <-> sourceSession)
  const provs = await session.$link.provenances.fetchPage();
  assert.equal(provs.data.length, 1);
  assert.equal(provs.data[0].provenanceId, "prov-cisa-d1-seed-001");

  const prov = await runtime
    .client($Objects.QuestionSourceProvenance)
    .fetchOne("prov-cisa-d1-seed-001");
  const sourceSession = await prov.$link.sourceSession.fetchOne();
  assert.equal(sourceSession.sessionId, "sess-cisa-d1-seed-001");

  // 7-8: sessionToAttestation (sessionAttestations <-> originSession)
  const sessAttests = await session.$link.sessionAttestations.fetchPage();
  assert.equal(sessAttests.data.length, 1);
  assert.equal(sessAttests.data[0].attestationId, "attest-cisa-d1-seed-001");

  const originSession = await attestation.$link.originSession.fetchOne();
  assert.equal(originSession.sessionId, "sess-cisa-d1-seed-001");

  // 9-10: manabiCharterGateToReceipt (gateReceipts <-> charterGate)
  const gate = await runtime.client($Objects.ManabiCharterGate).fetchOne("gate-mcp1");
  const receipts = await gate.$link.gateReceipts.fetchPage();
  assert.equal(receipts.data.length, 1);
  assert.equal(receipts.data[0].gateCode, "MCP1");

  const backGate = await receipts.data[0].$link.charterGate.fetchOne();
  assert.equal(backGate.gateId, "gate-mcp1");
});

test("two-phase VALIDATE_ONLY -> VALIDATE_AND_EXECUTE works end-to-end across all 5 actions and persists state", async () => {
  const tmpDir = mkdtempSync(join(tmpdir(), "manabi-osdk-state-"));
  const statePath = join(tmpDir, "state.json");
  const ts = "2026-12-12T06:00:00.000Z";
  try {
    const runtime = createManabiCertPrepOsdkRuntime({ statePath });

    // 1. registerStudyDomain
    const domBase = {
      domainId: "cissp-d3",
      certPathway: "cissp",
      domainCode: "D3",
      displayTitle: "Security Architecture and Engineering",
      externalVendorAffiliated: false,
      passRatePredictorEnabled: false,
      conceptCount: 18,
      localStateSchema: MANABI_LOCAL_STATE_SCHEMA,
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: ts,
      updatedAt: ts,
    };
    const domDigest = computeActionDigest("register-study-domain", domBase);
    const domVal = await runtime.client($Actions.registerStudyDomain).applyAction(
      { ...domBase, executionMode: "VALIDATE_ONLY", validationDigest: domDigest },
      { $validateOnly: true },
    );
    assert.equal(domVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(domDigest), true);

    const domExec = await runtime.client($Actions.registerStudyDomain).applyAction(
      { ...domBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: domDigest },
      { $returnEdits: true },
    );
    assert.equal(domExec.type, "edits");
    assert.equal(runtime.hasValidationTicket(domDigest), false);

    // 2. recordCertPrepSession
    const sessBase = {
      sessionId: "sess-cissp-d3-001",
      domainId: "cissp-d3",
      learnerDidOrPseudonym: "pseudo-minor-30d-rotation-01",
      learnerAgeBucket: "minor",
      certPathway: "cissp",
      questionSource: "synthetic-baien-generated",
      sessionDurationMinutes: 20,
      timerModeOptedIn: false,
      conceptCountReviewed: 3,
      hasEncryptedDetailEnvelope: false,
      egressPermitted: false,
      governanceStatus: "recorded",
      sessionStartUtc: ts,
    };
    const sessDigest = computeActionDigest("record-cert-prep-session", sessBase);
    const sessVal = await runtime.client($Actions.recordCertPrepSession).applyAction(
      { ...sessBase, executionMode: "VALIDATE_ONLY", validationDigest: sessDigest },
      { $validateOnly: true },
    );
    assert.equal(sessVal.result, "VALID");
    await runtime.client($Actions.recordCertPrepSession).applyAction(
      { ...sessBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: sessDigest },
      { $returnEdits: true },
    );

    // 3. registerQuestionProvenance
    const provBase = {
      provenanceId: "prov-cissp-d3-001",
      sessionId: "sess-cissp-d3-001",
      questionSource: "synthetic-baien-generated",
      seedDigestSha256: sha256("cissp-d3-seed-001"),
      upstreamLexiconCommit: "9e143794201c3cc457cbbe5e9725bf9353c76f02",
      vendorItemReproduced: false,
      r2PersonalImportBlocked: true,
      egressPermitted: false,
      governanceStatus: "passed",
      verifiedAt: ts,
    };
    const provDigest = computeActionDigest("register-question-provenance", provBase);
    assert.equal(
      (
        await runtime.client($Actions.registerQuestionProvenance).applyAction(
          { ...provBase, executionMode: "VALIDATE_ONLY", validationDigest: provDigest },
          { $validateOnly: true },
        )
      ).result,
      "VALID",
    );
    await runtime.client($Actions.registerQuestionProvenance).applyAction(
      { ...provBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: provDigest },
      { $returnEdits: true },
    );

    // 4. issueDomainMasteryAttestation
    const attestBase = {
      attestationId: "attest-cissp-d3-001",
      domainId: "cissp-d3",
      sessionId: "sess-cissp-d3-001",
      subjectDid: "pseudo-minor-30d-rotation-01",
      certPathway: "cissp",
      demonstrationType: "scenario-walkthrough-recorded",
      demonstrationArtifactCid: "bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
      witnessCount: 1,
      credentialClaimedAttested: false,
      egressPermitted: false,
      governanceStatus: "recorded",
      issuedAtUtc: ts,
    };
    const attestDigest = computeActionDigest("issue-domain-mastery-attestation", attestBase);
    assert.equal(
      (
        await runtime.client($Actions.issueDomainMasteryAttestation).applyAction(
          { ...attestBase, executionMode: "VALIDATE_ONLY", validationDigest: attestDigest },
          { $validateOnly: true },
        )
      ).result,
      "VALID",
    );
    await runtime.client($Actions.issueDomainMasteryAttestation).applyAction(
      { ...attestBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: attestDigest },
      { $returnEdits: true },
    );

    // 5. verifyManabiCharterGate (also emits linked ManabiGateReceipt)
    const gateBase = {
      gateId: "gate-mcp7",
      gateCode: "MCP7",
      gateTitle: "Deterministic Palantir OSDK Artifact & SDK Manifest Integrity",
      adrReference: "AWAI-4352",
      invariantSummary: "Verified in osdk.test.mts",
      verdict: "passed",
      failureReason: "none",
      executionPlane: runtime.executionPlane,
      egressPermitted: false,
      governanceStatus: "passed",
      evaluatedAt: ts,
    };
    const gateDigest = computeActionDigest("verify-manabi-charter-gate", gateBase);
    assert.equal(
      (
        await runtime.client($Actions.verifyManabiCharterGate).applyAction(
          { ...gateBase, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
          { $validateOnly: true },
        )
      ).result,
      "VALID",
    );
    await runtime.client($Actions.verifyManabiCharterGate).applyAction(
      { ...gateBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
      { $returnEdits: true },
    );

    // Reload from persisted statePath and verify objects survive
    const reloaded = createManabiCertPrepOsdkRuntime({ statePath });
    const loadedDomain = await reloaded.client($Objects.StudyDomain).fetchOne("cissp-d3");
    assert.equal(loadedDomain.displayTitle, "Security Architecture and Engineering");
    const loadedGate = await reloaded.client($Objects.ManabiCharterGate).fetchOne("gate-mcp7");
    const gateReceipts = await loadedGate.$link.gateReceipts.fetchPage();
    assert.equal(gateReceipts.data.length, 2);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("fail-closed enforcement rejects unvalidated tickets, tampered digests, egress=true, secrets, port 8788, and constitutional violations", async () => {
  const runtime = createManabiCertPrepOsdkRuntime();
  const ts = "2026-12-12T06:00:00.000Z";

  // 1. Missing VALIDATE_ONLY ticket
  const domBase = {
    domainId: "cisa-d2",
    certPathway: "cisa",
    domainCode: "D2",
    displayTitle: "Governance and Management of IT",
    externalVendorAffiliated: false,
    passRatePredictorEnabled: false,
    conceptCount: 10,
    localStateSchema: MANABI_LOCAL_STATE_SCHEMA,
    egressPermitted: false,
    governanceStatus: "admitted",
    createdAt: ts,
    updatedAt: ts,
  };
  const domDigest = computeActionDigest("register-study-domain", domBase);
  await assert.rejects(
    () =>
      runtime.client($Actions.registerStudyDomain).applyAction(
        { ...domBase, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: domDigest },
        { $returnEdits: true },
      ),
  );
  assert.equal(runtime.getSnapshot().objects.StudyDomain["cisa-d2"], undefined);

  // 2. Tampered digest
  const badDigestRes = await runtime.client($Actions.registerStudyDomain).applyAction(
    { ...domBase, executionMode: "VALIDATE_ONLY", validationDigest: "0".repeat(64) },
    { $validateOnly: true },
  );
  assert.equal(badDigestRes.result, "INVALID");

  // 3. Green-Cross egressPermitted: true rejected
  const egressBad = { ...domBase, egressPermitted: true };
  const egressRes = await runtime.client($Actions.registerStudyDomain).applyAction(
    {
      ...egressBad,
      executionMode: "VALIDATE_ONLY",
      validationDigest: computeActionDigest("register-study-domain", egressBad),
    },
    { $validateOnly: true },
  );
  assert.equal(egressRes.result, "INVALID");

  // 4. Credential Cards ADR-0093 secret leakage rejected
  const secretBad = { ...domBase, displayTitle: "sk-live-1234567890abcdef12345678" };
  const secretRes = await runtime.client($Actions.registerStudyDomain).applyAction(
    {
      ...secretBad,
      executionMode: "VALIDATE_ONLY",
      validationDigest: computeActionDigest("register-study-domain", secretBad),
    },
    { $validateOnly: true },
  );
  assert.equal(secretRes.result, "INVALID");

  // 5. Port 8788 / excluded host reference rejected
  const portBad = { ...domBase, displayTitle: "http://127.0.0.1:8788/osdk" };
  const portRes = await runtime.client($Actions.registerStudyDomain).applyAction(
    {
      ...portBad,
      executionMode: "VALIDATE_ONLY",
      validationDigest: computeActionDigest("register-study-domain", portBad),
    },
    { $validateOnly: true },
  );
  assert.equal(portRes.result, "INVALID");

  // 6. G17 vendor affiliation & G15 passRatePredictorEnabled rejected
  const g17Bad = { ...domBase, externalVendorAffiliated: true };
  assert.equal(
    (
      await runtime.client($Actions.registerStudyDomain).applyAction(
        {
          ...g17Bad,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-study-domain", g17Bad),
        },
        { $validateOnly: true },
      )
    ).result,
    "INVALID",
  );
  const g15Bad = { ...domBase, passRatePredictorEnabled: true };
  assert.equal(
    (
      await runtime.client($Actions.registerStudyDomain).applyAction(
        {
          ...g15Bad,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-study-domain", g15Bad),
        },
        { $validateOnly: true },
      )
    ).result,
    "INVALID",
  );

  // 7. G16 official vendor questionSource & G6 minor encrypted detail envelope rejected
  const g16Bad = {
    sessionId: "sess-bad-g16",
    domainId: "cisa-d1",
    learnerDidOrPseudonym: "did:plc:test",
    learnerAgeBucket: "adult",
    certPathway: "cisa",
    questionSource: "official-isaca-reproduced",
    sessionDurationMinutes: 15,
    timerModeOptedIn: false,
    conceptCountReviewed: 1,
    hasEncryptedDetailEnvelope: false,
    egressPermitted: false,
    governanceStatus: "recorded",
    sessionStartUtc: ts,
  };
  assert.equal(
    (
      await runtime.client($Actions.recordCertPrepSession).applyAction(
        {
          ...g16Bad,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-cert-prep-session", g16Bad),
        },
        { $validateOnly: true },
      )
    ).result,
    "INVALID",
  );

  const g6MinorBad = {
    ...g16Bad,
    sessionId: "sess-bad-g6",
    learnerAgeBucket: "minor",
    questionSource: "synthetic-baien-generated",
    hasEncryptedDetailEnvelope: true,
  };
  assert.equal(
    (
      await runtime.client($Actions.recordCertPrepSession).applyAction(
        {
          ...g6MinorBad,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-cert-prep-session", g6MinorBad),
        },
        { $validateOnly: true },
      )
    ).result,
    "INVALID",
  );

  // 8. G7+N12 credentialClaimedAttested: true rejected
  const g7Bad = {
    attestationId: "attest-bad-g7",
    domainId: "cisa-d1",
    sessionId: "sess-cisa-d1-seed-001",
    subjectDid: "did:plc:test",
    certPathway: "cisa",
    demonstrationType: "concept-explanation-recorded",
    demonstrationArtifactCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
    witnessCount: 0,
    credentialClaimedAttested: true,
    egressPermitted: false,
    governanceStatus: "recorded",
    issuedAtUtc: ts,
  };
  assert.equal(
    (
      await runtime.client($Actions.issueDomainMasteryAttestation).applyAction(
        {
          ...g7Bad,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("issue-domain-mastery-attestation", g7Bad),
        },
        { $validateOnly: true },
      )
    ).result,
    "INVALID",
  );
});
