import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerQuestionProvenance {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    provenanceId: {
      displayName: 'ProvenanceId';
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
    r2PersonalImportBlocked: {
      displayName: 'R2PersonalImportBlocked';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    seedDigestSha256: {
      displayName: 'SeedDigestSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sessionId: {
      displayName: 'SessionId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    upstreamLexiconCommit: {
      displayName: 'UpstreamLexiconCommit';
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
    vendorItemReproduced: {
      displayName: 'VendorItemReproduced';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  export interface Params {
    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly provenanceId: ActionParam.PrimitiveType<'string'>;

    readonly questionSource: ActionParam.PrimitiveType<'string'>;

    readonly r2PersonalImportBlocked: ActionParam.PrimitiveType<'boolean'>;

    readonly seedDigestSha256: ActionParam.PrimitiveType<'string'>;

    readonly sessionId: ActionParam.PrimitiveType<'string'>;

    readonly upstreamLexiconCommit: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly vendorItemReproduced: ActionParam.PrimitiveType<'boolean'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: registerQuestionProvenance.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerQuestionProvenance.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} provenanceId
 * @param {ActionParam.PrimitiveType<"string">} questionSource
 * @param {ActionParam.PrimitiveType<"boolean">} r2PersonalImportBlocked
 * @param {ActionParam.PrimitiveType<"string">} seedDigestSha256
 * @param {ActionParam.PrimitiveType<"string">} sessionId
 * @param {ActionParam.PrimitiveType<"string">} upstreamLexiconCommit
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"boolean">} vendorItemReproduced
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 */
export interface registerQuestionProvenance extends ActionDefinition<registerQuestionProvenance.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerQuestionProvenance';
    description: '';
    displayName: 'Register Question Provenance';
    modifiedEntities: {
      QuestionSourceProvenance: {
        created: true;
        modified: false;
      };
    };
    parameters: registerQuestionProvenance.ParamsDefinition;
    rid: 'ri.action.register-question-provenance';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-question-provenance';

    signatures: registerQuestionProvenance.Signatures;
  };
  apiName: 'registerQuestionProvenance';
  type: 'action';
  unsanitizedApiName: 'register-question-provenance';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerQuestionProvenance: registerQuestionProvenance = {
  apiName: 'registerQuestionProvenance',
  type: 'action',
  unsanitizedApiName: 'register-question-provenance',
  osdkMetadata: $osdkMetadata,
};
