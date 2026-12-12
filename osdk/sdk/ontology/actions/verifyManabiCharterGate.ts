import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace verifyManabiCharterGate {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    adrReference: {
      displayName: 'AdrReference';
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
    evaluatedAt: {
      displayName: 'EvaluatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionPlane: {
      displayName: 'ExecutionPlane';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    failureReason: {
      displayName: 'FailureReason';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateCode: {
      displayName: 'GateCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateId: {
      displayName: 'GateId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateTitle: {
      displayName: 'GateTitle';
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
    invariantSummary: {
      displayName: 'InvariantSummary';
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
    verdict: {
      displayName: 'Verdict';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly adrReference: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly evaluatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly failureReason: ActionParam.PrimitiveType<'string'>;

    readonly gateCode: ActionParam.PrimitiveType<'string'>;

    readonly gateId: ActionParam.PrimitiveType<'string'>;

    readonly gateTitle: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly invariantSummary: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verdict: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: verifyManabiCharterGate.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<verifyManabiCharterGate.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} adrReference
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"timestamp">} evaluatedAt
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} failureReason
 * @param {ActionParam.PrimitiveType<"string">} gateCode
 * @param {ActionParam.PrimitiveType<"string">} gateId
 * @param {ActionParam.PrimitiveType<"string">} gateTitle
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} invariantSummary
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} verdict
 */
export interface verifyManabiCharterGate extends ActionDefinition<verifyManabiCharterGate.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'verifyManabiCharterGate';
    description: '';
    displayName: 'Verify Manabi Charter Gate';
    modifiedEntities: {
      ManabiCharterGate: {
        created: true;
        modified: false;
      };
    };
    parameters: verifyManabiCharterGate.ParamsDefinition;
    rid: 'ri.action.verify-manabi-charter-gate';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'verify-manabi-charter-gate';

    signatures: verifyManabiCharterGate.Signatures;
  };
  apiName: 'verifyManabiCharterGate';
  type: 'action';
  unsanitizedApiName: 'verify-manabi-charter-gate';
  osdkMetadata: typeof $osdkMetadata;
}

export const verifyManabiCharterGate: verifyManabiCharterGate = {
  apiName: 'verifyManabiCharterGate',
  type: 'action',
  unsanitizedApiName: 'verify-manabi-charter-gate',
  osdkMetadata: $osdkMetadata,
};
