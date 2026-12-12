import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ManabiCharterGate } from './ManabiCharterGate.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace ManabiGateReceipt {
  export type PropertyKeys =
    | 'egressPermitted'
    | 'evidenceDigestSha256'
    | 'evidenceSummary'
    | 'executionMode'
    | 'executionPlane'
    | 'gateCode'
    | 'gateId'
    | 'governanceStatus'
    | 'receiptId'
    | 'recordedAt'
    | 'validationDigest'
    | 'verdict';

  export interface Links {
    readonly charterGate: $SingleLinkAccessor<ManabiCharterGate>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EvidenceDigestSha256'
     */
    readonly evidenceDigestSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EvidenceSummary'
     */
    readonly evidenceSummary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GateCode'
     */
    readonly gateCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GateId'
     */
    readonly gateId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptId'
     */
    readonly receiptId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verdict'
     */
    readonly verdict: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ManabiGateReceipt, ManabiGateReceipt.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ManabiGateReceipt.Props = keyof ManabiGateReceipt.Props,
  > = $Osdk.Instance<ManabiGateReceipt, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ManabiGateReceipt.Props = keyof ManabiGateReceipt.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ManabiGateReceipt extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ManabiGateReceipt';
  primaryKeyApiName: 'receiptId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ManabiGateReceipt.ObjectSet;
    props: ManabiGateReceipt.Props;
    linksType: ManabiGateReceipt.Links;
    strictProps: ManabiGateReceipt.StrictProps;
    requiredProps: 'receiptId';
    apiName: 'ManabiGateReceipt';
    description: 'Immutable SHA-256 verification receipt linked to a ManabiCharterGate evaluation across 21mbp Node 24 and Awai VM Linux aarch64.';
    displayName: 'Manabi Gate Receipt';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      ManabiCertPrepGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      ManabiCertPrepGovernedArtifact: {};
    };
    links: {
      charterGate: $ObjectMetadata.Link<ManabiCharterGate, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'receiptId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvidenceDigestSha256'
       */
      evidenceDigestSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvidenceSummary'
       */
      evidenceSummary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateCode'
       */
      gateCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateId'
       */
      gateId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptId'
       */
      receiptId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verdict'
       */
      verdict: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ManabiGateReceipt';
    status: 'ACTIVE';
    titleProperty: 'receiptId';
    type: 'object';
    visibility: undefined;
  };
}

export const ManabiGateReceipt = {
  type: 'object',
  apiName: 'ManabiGateReceipt',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'receiptId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ManabiGateReceipt',
  },
} satisfies ManabiGateReceipt & { internalDoNotUseMetadata: { rid: string } } as ManabiGateReceipt;
