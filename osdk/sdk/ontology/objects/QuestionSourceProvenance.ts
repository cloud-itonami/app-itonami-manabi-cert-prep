import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CertPrepSession } from './CertPrepSession.js';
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

export namespace QuestionSourceProvenance {
  export type PropertyKeys =
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'provenanceId'
    | 'questionSource'
    | 'r2PersonalImportBlocked'
    | 'seedDigestSha256'
    | 'sessionId'
    | 'upstreamLexiconCommit'
    | 'validationDigest'
    | 'vendorItemReproduced'
    | 'verifiedAt';

  export interface Links {
    readonly sourceSession: $SingleLinkAccessor<CertPrepSession>;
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
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProvenanceId'
     */
    readonly provenanceId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'QuestionSource'
     */
    readonly questionSource: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'R2PersonalImportBlocked'
     */
    readonly r2PersonalImportBlocked: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SeedDigestSha256'
     */
    readonly seedDigestSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SessionId'
     */
    readonly sessionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpstreamLexiconCommit'
     */
    readonly upstreamLexiconCommit: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VendorItemReproduced'
     */
    readonly vendorItemReproduced: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<QuestionSourceProvenance, QuestionSourceProvenance.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof QuestionSourceProvenance.Props = keyof QuestionSourceProvenance.Props,
  > = $Osdk.Instance<QuestionSourceProvenance, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof QuestionSourceProvenance.Props = keyof QuestionSourceProvenance.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface QuestionSourceProvenance extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'QuestionSourceProvenance';
  primaryKeyApiName: 'provenanceId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: QuestionSourceProvenance.ObjectSet;
    props: QuestionSourceProvenance.Props;
    linksType: QuestionSourceProvenance.Links;
    strictProps: QuestionSourceProvenance.StrictProps;
    requiredProps: 'provenanceId';
    apiName: 'QuestionSourceProvenance';
    description: 'Deterministic provenance proof for synthetic-baien-generated or user-imported-personal-only items confirming zero official vendor past-question reproduction (G16) and R2 import lock.';
    displayName: 'Question Source Provenance';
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
      sourceSession: $ObjectMetadata.Link<CertPrepSession, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'provenanceId';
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
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProvenanceId'
       */
      provenanceId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QuestionSource'
       */
      questionSource: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'R2PersonalImportBlocked'
       */
      r2PersonalImportBlocked: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SeedDigestSha256'
       */
      seedDigestSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SessionId'
       */
      sessionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpstreamLexiconCommit'
       */
      upstreamLexiconCommit: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VendorItemReproduced'
       */
      vendorItemReproduced: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.QuestionSourceProvenance';
    status: 'ACTIVE';
    titleProperty: 'provenanceId';
    type: 'object';
    visibility: undefined;
  };
}

export const QuestionSourceProvenance = {
  type: 'object',
  apiName: 'QuestionSourceProvenance',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'provenanceId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.QuestionSourceProvenance',
  },
} satisfies QuestionSourceProvenance & { internalDoNotUseMetadata: { rid: string } } as QuestionSourceProvenance;
