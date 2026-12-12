import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { StudyDomain } from './StudyDomain.js';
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

export namespace DomainMasteryAttestation {
  export type PropertyKeys =
    | 'attestationId'
    | 'certPathway'
    | 'credentialClaimedAttested'
    | 'demonstrationArtifactCid'
    | 'demonstrationType'
    | 'domainId'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'issuedAtUtc'
    | 'sessionId'
    | 'subjectDid'
    | 'validationDigest'
    | 'witnessCount';

  export interface Links {
    readonly originSession: $SingleLinkAccessor<CertPrepSession>;
    readonly targetDomain: $SingleLinkAccessor<StudyDomain>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AttestationId'
     */
    readonly attestationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'CertPathway'
     */
    readonly certPathway: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CredentialClaimedAttested'
     */
    readonly credentialClaimedAttested: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DemonstrationArtifactCid'
     */
    readonly demonstrationArtifactCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DemonstrationType'
     */
    readonly demonstrationType: $PropType['string'] | undefined;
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
     *   display name: 'IssuedAtUtc'
     */
    readonly issuedAtUtc: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SessionId'
     */
    readonly sessionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SubjectDid'
     */
    readonly subjectDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WitnessCount'
     */
    readonly witnessCount: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DomainMasteryAttestation, DomainMasteryAttestation.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomainMasteryAttestation.Props = keyof DomainMasteryAttestation.Props,
  > = $Osdk.Instance<DomainMasteryAttestation, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomainMasteryAttestation.Props = keyof DomainMasteryAttestation.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DomainMasteryAttestation extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DomainMasteryAttestation';
  primaryKeyApiName: 'attestationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DomainMasteryAttestation.ObjectSet;
    props: DomainMasteryAttestation.Props;
    linksType: DomainMasteryAttestation.Links;
    strictProps: DomainMasteryAttestation.StrictProps;
    requiredProps: 'attestationId';
    apiName: 'DomainMasteryAttestation';
    description: 'Replayable self-paced competence demonstration aligned with com.etzhayyim.manabi.domainMasteryAttestation (G7+N12/N13 credentialClaimedAttested const false).';
    displayName: 'Domain Mastery Attestation';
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
      originSession: $ObjectMetadata.Link<CertPrepSession, false>;
      targetDomain: $ObjectMetadata.Link<StudyDomain, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'attestationId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AttestationId'
       */
      attestationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CertPathway'
       */
      certPathway: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CredentialClaimedAttested'
       */
      credentialClaimedAttested: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DemonstrationArtifactCid'
       */
      demonstrationArtifactCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DemonstrationType'
       */
      demonstrationType: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'IssuedAtUtc'
       */
      issuedAtUtc: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SessionId'
       */
      sessionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SubjectDid'
       */
      subjectDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WitnessCount'
       */
      witnessCount: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.DomainMasteryAttestation';
    status: 'ACTIVE';
    titleProperty: 'attestationId';
    type: 'object';
    visibility: undefined;
  };
}

export const DomainMasteryAttestation = {
  type: 'object',
  apiName: 'DomainMasteryAttestation',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'attestationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.DomainMasteryAttestation',
  },
} satisfies DomainMasteryAttestation & { internalDoNotUseMetadata: { rid: string } } as DomainMasteryAttestation;
