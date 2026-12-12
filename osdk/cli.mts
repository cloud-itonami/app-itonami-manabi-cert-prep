import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  MANABI_CHARTER_GATES,
  MANABI_MASTER_ADR,
  MANABI_SUB_CHARTER_ADR,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import {
  $Objects,
  createManabiCertPrepOsdkRuntime,
  getSchemaSummary,
} from "./runtime.mts";

function parseArgs(argv: string[]): { command: string } {
  const command = argv[0] ?? "validate";
  return { command };
}

export async function runValidate() {
  const runtime = createManabiCertPrepOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const domains = await runtime.client($Objects.StudyDomain).fetchPage({ $pageSize: 50 });
  const sessions = await runtime.client($Objects.CertPrepSession).fetchPage({ $pageSize: 50 });
  const attestations = await runtime
    .client($Objects.DomainMasteryAttestation)
    .fetchPage({ $pageSize: 50 });
  const provenances = await runtime
    .client($Objects.QuestionSourceProvenance)
    .fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.ManabiCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.ManabiGateReceipt).fetchPage({ $pageSize: 50 });

  const allGatesPassed =
    gates.data.length === MANABI_CHARTER_GATES.length &&
    gates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const studySummary = runtime.getStudySummary();

  const ok =
    artifacts.errors.length === 0 &&
    domains.data.length >= 2 &&
    sessions.data.length >= 1 &&
    attestations.data.length >= 1 &&
    provenances.data.length >= 1 &&
    gates.data.length === MANABI_CHARTER_GATES.length &&
    receipts.data.length === MANABI_CHARTER_GATES.length &&
    studySummary.allAttestationsNonCredential &&
    studySummary.allProvenancesNonVendor &&
    allGatesPassed;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      studyDomains: domains.data.length,
      certPrepSessions: sessions.data.length,
      domainMasteryAttestations: attestations.data.length,
      questionSourceProvenances: provenances.data.length,
      manabiCharterGates: gates.data.length,
      manabiGateReceipts: receipts.data.length,
    },
    studySummary,
    guardrails: {
      manabiSubCharterAdr: MANABI_SUB_CHARTER_ADR,
      manabiMasterAdr: MANABI_MASTER_ADR,
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      hygieneValid: artifacts.hygieneValid,
      greenCrossW1Valid: artifacts.greenCrossW1Valid,
      credentialCardsValid: artifacts.credentialCardsValid,
      port8788ScopeValid: artifacts.port8788ScopeValid,
      constitutionalStudyValid: artifacts.constitutionalStudyValid,
      tauriCspPinsParityValid: artifacts.tauriCspPinsParityValid,
      sdkManifestValid: artifacts.sdkManifestValid,
      vendorPinCount: artifacts.vendorPinCount,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runInspect() {
  const runtime = createManabiCertPrepOsdkRuntime();
  const snapshot = runtime.getSnapshot();
  return {
    ok: runtime.repoArtifacts.errors.length === 0,
    command: "inspect",
    executionPlane: runtime.executionPlane,
    ontology: getSchemaSummary(),
    studySummary: runtime.getStudySummary(),
    studyDomains: Object.values(snapshot.objects.StudyDomain).map((d) => ({
      domainId: d.domainId,
      certPathway: d.certPathway,
      domainCode: d.domainCode,
      displayTitle: d.displayTitle,
      externalVendorAffiliated: d.externalVendorAffiliated,
      passRatePredictorEnabled: d.passRatePredictorEnabled,
    })),
    charterGates: Object.values(snapshot.objects.ManabiCharterGate).map((g) => ({
      gateCode: g.gateCode,
      verdict: g.verdict,
      adrReference: g.adrReference,
    })),
    sdkManifest: runtime.repoArtifacts.sdkManifest,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "inspect") {
    output = await runInspect();
  } else {
    console.error(`Unknown command: ${command}. Expected validate | inspect`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
