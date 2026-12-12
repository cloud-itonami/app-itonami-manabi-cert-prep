import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerStudyDomain {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    certPathway: {
      displayName: 'CertPathway';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    conceptCount: {
      displayName: 'ConceptCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    displayTitle: {
      displayName: 'DisplayTitle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    domainCode: {
      displayName: 'DomainCode';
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
    externalVendorAffiliated: {
      displayName: 'ExternalVendorAffiliated';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    localStateSchema: {
      displayName: 'LocalStateSchema';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    passRatePredictorEnabled: {
      displayName: 'PassRatePredictorEnabled';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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

    readonly conceptCount: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly displayTitle: ActionParam.PrimitiveType<'string'>;

    readonly domainCode: ActionParam.PrimitiveType<'string'>;

    readonly domainId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly externalVendorAffiliated: ActionParam.PrimitiveType<'boolean'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly localStateSchema: ActionParam.PrimitiveType<'string'>;

    readonly passRatePredictorEnabled: ActionParam.PrimitiveType<'boolean'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: registerStudyDomain.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerStudyDomain.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} certPathway
 * @param {ActionParam.PrimitiveType<"integer">} conceptCount
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} displayTitle
 * @param {ActionParam.PrimitiveType<"string">} domainCode
 * @param {ActionParam.PrimitiveType<"string">} domainId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"boolean">} externalVendorAffiliated
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} localStateSchema
 * @param {ActionParam.PrimitiveType<"boolean">} passRatePredictorEnabled
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerStudyDomain extends ActionDefinition<registerStudyDomain.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerStudyDomain';
    description: '';
    displayName: 'Register Study Domain';
    modifiedEntities: {
      StudyDomain: {
        created: true;
        modified: false;
      };
    };
    parameters: registerStudyDomain.ParamsDefinition;
    rid: 'ri.action.register-study-domain';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-study-domain';

    signatures: registerStudyDomain.Signatures;
  };
  apiName: 'registerStudyDomain';
  type: 'action';
  unsanitizedApiName: 'register-study-domain';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerStudyDomain: registerStudyDomain = {
  apiName: 'registerStudyDomain',
  type: 'action',
  unsanitizedApiName: 'register-study-domain',
  osdkMetadata: $osdkMetadata,
};
