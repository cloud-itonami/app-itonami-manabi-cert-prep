import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCertPrepSession {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    certPathway: {
      displayName: 'CertPathway';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    conceptCountReviewed: {
      displayName: 'ConceptCountReviewed';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    hasEncryptedDetailEnvelope: {
      displayName: 'HasEncryptedDetailEnvelope';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    learnerAgeBucket: {
      displayName: 'LearnerAgeBucket';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    learnerDidOrPseudonym: {
      displayName: 'LearnerDidOrPseudonym';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    questionSource: {
      displayName: 'QuestionSource';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sessionDurationMinutes: {
      displayName: 'SessionDurationMinutes';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    sessionId: {
      displayName: 'SessionId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sessionStartUtc: {
      displayName: 'SessionStartUtc';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    timerModeOptedIn: {
      displayName: 'TimerModeOptedIn';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly certPathway: ActionParam.PrimitiveType<'string'>;

    readonly conceptCountReviewed: ActionParam.PrimitiveType<'integer'>;

    readonly domainId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hasEncryptedDetailEnvelope: ActionParam.PrimitiveType<'boolean'>;

    readonly learnerAgeBucket: ActionParam.PrimitiveType<'string'>;

    readonly learnerDidOrPseudonym: ActionParam.PrimitiveType<'string'>;

    readonly questionSource: ActionParam.PrimitiveType<'string'>;

    readonly sessionDurationMinutes: ActionParam.PrimitiveType<'integer'>;

    readonly sessionId: ActionParam.PrimitiveType<'string'>;

    readonly sessionStartUtc: ActionParam.PrimitiveType<'timestamp'>;

    readonly timerModeOptedIn: ActionParam.PrimitiveType<'boolean'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordCertPrepSession.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCertPrepSession.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} certPathway
 * @param {ActionParam.PrimitiveType<"integer">} conceptCountReviewed
 * @param {ActionParam.PrimitiveType<"string">} domainId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} hasEncryptedDetailEnvelope
 * @param {ActionParam.PrimitiveType<"string">} learnerAgeBucket
 * @param {ActionParam.PrimitiveType<"string">} learnerDidOrPseudonym
 * @param {ActionParam.PrimitiveType<"string">} questionSource
 * @param {ActionParam.PrimitiveType<"integer">} sessionDurationMinutes
 * @param {ActionParam.PrimitiveType<"string">} sessionId
 * @param {ActionParam.PrimitiveType<"timestamp">} sessionStartUtc
 * @param {ActionParam.PrimitiveType<"boolean">} timerModeOptedIn
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordCertPrepSession extends ActionDefinition<recordCertPrepSession.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCertPrepSession';
    description: '';
    displayName: 'Record Cert Prep Session';
    modifiedEntities: {
      CertPrepSession: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCertPrepSession.ParamsDefinition;
    rid: 'ri.action.record-cert-prep-session';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-cert-prep-session';

    signatures: recordCertPrepSession.Signatures;
  };
  apiName: 'recordCertPrepSession';
  type: 'action';
  unsanitizedApiName: 'record-cert-prep-session';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCertPrepSession: recordCertPrepSession = {
  apiName: 'recordCertPrepSession',
  type: 'action',
  unsanitizedApiName: 'record-cert-prep-session',
  osdkMetadata: $osdkMetadata,
};
