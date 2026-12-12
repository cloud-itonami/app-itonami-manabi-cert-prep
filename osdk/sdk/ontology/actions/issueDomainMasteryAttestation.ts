import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace issueDomainMasteryAttestation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    attestationId: {
      displayName: 'AttestationId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    certPathway: {
      displayName: 'CertPathway';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    credentialClaimedAttested: {
      displayName: 'CredentialClaimedAttested';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    demonstrationArtifactCid: {
      displayName: 'DemonstrationArtifactCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    demonstrationType: {
      displayName: 'DemonstrationType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    domainId: {
      displayName: 'DomainId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    issuedAtUtc: {
      displayName: 'IssuedAtUtc';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    sessionId: {
      displayName: 'SessionId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    subjectDid: {
      displayName: 'SubjectDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    witnessCount: {
      displayName: 'WitnessCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  export interface Params {
    readonly attestationId: ActionParam.PrimitiveType<'string'>;

    readonly certPathway: ActionParam.PrimitiveType<'string'>;

    readonly credentialClaimedAttested: ActionParam.PrimitiveType<'boolean'>;

    readonly demonstrationArtifactCid: ActionParam.PrimitiveType<'string'>;

    readonly demonstrationType: ActionParam.PrimitiveType<'string'>;

    readonly domainId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly issuedAtUtc: ActionParam.PrimitiveType<'timestamp'>;

    readonly sessionId: ActionParam.PrimitiveType<'string'>;

    readonly subjectDid: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessCount: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: issueDomainMasteryAttestation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<issueDomainMasteryAttestation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} attestationId
 * @param {ActionParam.PrimitiveType<"string">} certPathway
 * @param {ActionParam.PrimitiveType<"boolean">} credentialClaimedAttested
 * @param {ActionParam.PrimitiveType<"string">} demonstrationArtifactCid
 * @param {ActionParam.PrimitiveType<"string">} demonstrationType
 * @param {ActionParam.PrimitiveType<"string">} domainId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} issuedAtUtc
 * @param {ActionParam.PrimitiveType<"string">} sessionId
 * @param {ActionParam.PrimitiveType<"string">} subjectDid
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"integer">} witnessCount
 */
export interface issueDomainMasteryAttestation extends ActionDefinition<issueDomainMasteryAttestation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'issueDomainMasteryAttestation';
    description: '';
    displayName: 'Issue Domain Mastery Attestation';
    modifiedEntities: {
      DomainMasteryAttestation: {
        created: true;
        modified: false;
      };
    };
    parameters: issueDomainMasteryAttestation.ParamsDefinition;
    rid: 'ri.action.issue-domain-mastery-attestation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'issue-domain-mastery-attestation';

    signatures: issueDomainMasteryAttestation.Signatures;
  };
  apiName: 'issueDomainMasteryAttestation';
  type: 'action';
  unsanitizedApiName: 'issue-domain-mastery-attestation';
  osdkMetadata: typeof $osdkMetadata;
}

export const issueDomainMasteryAttestation: issueDomainMasteryAttestation = {
  apiName: 'issueDomainMasteryAttestation',
  type: 'action',
  unsanitizedApiName: 'issue-domain-mastery-attestation',
  osdkMetadata: $osdkMetadata,
};
