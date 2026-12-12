import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { StudyDomain } from './StudyDomain.js';
import type { QuestionSourceProvenance } from './QuestionSourceProvenance.js';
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

export namespace CertPrepSession {
  export type PropertyKeys =
    | 'certPathway'
    | 'conceptCountReviewed'
    | 'domainId'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'hasEncryptedDetailEnvelope'
    | 'learnerAgeBucket'
    | 'learnerDidOrPseudonym'
    | 'questionSource'
    | 'sessionDurationMinutes'
    | 'sessionId'
    | 'sessionStartUtc'
    | 'timerModeOptedIn'
    | 'validationDigest';

  export interface Links {
    readonly provenances: QuestionSourceProvenance.ObjectSet;
    readonly sessionAttestations: DomainMasteryAttestation.ObjectSet;
    readonly studyDomain: $SingleLinkAccessor<StudyDomain>;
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
     *   display name: 'ConceptCountReviewed'
     */
    readonly conceptCountReviewed: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainId'
     */
    readonly domainId: $PropType['string'] | undefined;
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
     *   display name: 'HasEncryptedDetailEnvelope'
     */
    readonly hasEncryptedDetailEnvelope: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LearnerAgeBucket'
     */
    readonly learnerAgeBucket: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LearnerDidOrPseudonym'
     */
    readonly learnerDidOrPseudonym: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QuestionSource'
     */
    readonly questionSource: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SessionDurationMinutes'
     */
    readonly sessionDurationMinutes: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SessionId'
     */
    readonly sessionId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'SessionStartUtc'
     */
    readonly sessionStartUtc: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TimerModeOptedIn'
     */
    readonly timerModeOptedIn: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CertPrepSession, CertPrepSession.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CertPrepSession.Props = keyof CertPrepSession.Props,
  > = $Osdk.Instance<CertPrepSession, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CertPrepSession.Props = keyof CertPrepSession.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CertPrepSession extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CertPrepSession';
  primaryKeyApiName: 'sessionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CertPrepSession.ObjectSet;
    props: CertPrepSession.Props;
    linksType: CertPrepSession.Links;
    strictProps: CertPrepSession.StrictProps;
    requiredProps: 'sessionId';
    apiName: 'CertPrepSession';
    description: 'Per-session cert_prep attestation aligned with com.etzhayyim.manabi.certPrepSession (G6 learnerAgeBucket, G10 opt-in timer, G15 zero pass-rate fields, G16 closed questionSource enum).';
    displayName: 'Cert Prep Session';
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
      provenances: $ObjectMetadata.Link<QuestionSourceProvenance, true>;
      sessionAttestations: $ObjectMetadata.Link<DomainMasteryAttestation, true>;
      studyDomain: $ObjectMetadata.Link<StudyDomain, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'sessionId';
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
       *   display name: 'ConceptCountReviewed'
       */
      conceptCountReviewed: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainId'
       */
      domainId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'HasEncryptedDetailEnvelope'
       */
      hasEncryptedDetailEnvelope: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LearnerAgeBucket'
       */
      learnerAgeBucket: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LearnerDidOrPseudonym'
       */
      learnerDidOrPseudonym: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QuestionSource'
       */
      questionSource: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SessionDurationMinutes'
       */
      sessionDurationMinutes: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SessionId'
       */
      sessionId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SessionStartUtc'
       */
      sessionStartUtc: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TimerModeOptedIn'
       */
      timerModeOptedIn: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CertPrepSession';
    status: 'ACTIVE';
    titleProperty: 'sessionId';
    type: 'object';
    visibility: undefined;
  };
}

export const CertPrepSession = {
  type: 'object',
  apiName: 'CertPrepSession',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'sessionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CertPrepSession',
  },
} satisfies CertPrepSession & { internalDoNotUseMetadata: { rid: string } } as CertPrepSession;
