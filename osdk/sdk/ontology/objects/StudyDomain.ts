import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CertPrepSession } from './CertPrepSession.js';
import type { DomainMasteryAttestation } from './DomainMasteryAttestation.js';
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

export namespace StudyDomain {
  export type PropertyKeys =
    | 'certPathway'
    | 'conceptCount'
    | 'createdAt'
    | 'displayTitle'
    | 'domainCode'
    | 'domainId'
    | 'egressPermitted'
    | 'executionMode'
    | 'externalVendorAffiliated'
    | 'governanceStatus'
    | 'localStateSchema'
    | 'passRatePredictorEnabled'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly attestations: DomainMasteryAttestation.ObjectSet;
    readonly sessions: CertPrepSession.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CertPathway'
     */
    readonly certPathway: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConceptCount'
     */
    readonly conceptCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DisplayTitle'
     */
    readonly displayTitle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainCode'
     */
    readonly domainCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainId'
     */
    readonly domainId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExternalVendorAffiliated'
     */
    readonly externalVendorAffiliated: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalStateSchema'
     */
    readonly localStateSchema: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PassRatePredictorEnabled'
     */
    readonly passRatePredictorEnabled: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<StudyDomain, StudyDomain.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StudyDomain.Props = keyof StudyDomain.Props,
  > = $Osdk.Instance<StudyDomain, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StudyDomain.Props = keyof StudyDomain.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface StudyDomain extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'StudyDomain';
  primaryKeyApiName: 'domainId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: StudyDomain.ObjectSet;
    props: StudyDomain.Props;
    linksType: StudyDomain.Links;
    strictProps: StudyDomain.StrictProps;
    requiredProps: 'domainId';
    apiName: 'StudyDomain';
    description: 'Knowledge domain within CISA (D1-D5) or CISSP (D1-D8) Common Body of Knowledge under ADR-2605264400 (G15 no pass-rate predictor, G17 no exam-vendor affiliation).';
    displayName: 'Study Domain';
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
      attestations: $ObjectMetadata.Link<DomainMasteryAttestation, true>;
      sessions: $ObjectMetadata.Link<CertPrepSession, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'domainId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CertPathway'
       */
      certPathway: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConceptCount'
       */
      conceptCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DisplayTitle'
       */
      displayTitle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainCode'
       */
      domainCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainId'
       */
      domainId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExternalVendorAffiliated'
       */
      externalVendorAffiliated: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalStateSchema'
       */
      localStateSchema: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PassRatePredictorEnabled'
       */
      passRatePredictorEnabled: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.StudyDomain';
    status: 'ACTIVE';
    titleProperty: 'displayTitle';
    type: 'object';
    visibility: undefined;
  };
}

export const StudyDomain = {
  type: 'object',
  apiName: 'StudyDomain',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'domainId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.StudyDomain',
  },
} satisfies StudyDomain & { internalDoNotUseMetadata: { rid: string } } as StudyDomain;
