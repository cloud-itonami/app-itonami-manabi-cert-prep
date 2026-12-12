import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

import type {
  InterfaceDefinition as $InterfaceDefinition,
  InterfaceMetadata as $InterfaceMetadata,
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export type OsdkObjectLinks$ManabiCertPrepGovernedArtifact = {};

export namespace ManabiCertPrepGovernedArtifact {
  export type PropertyKeys = 'egressPermitted' | 'executionMode' | 'governanceStatus' | 'validationDigest';

  export interface Props {
    /**
     *   display name: 'Egress Permitted',
     *
     *   description: Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero unreviewed egress).
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   display name: 'Execution Mode',
     *
     *   description: Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   display name: 'Governance Status',
     *
     *   description: Fail-closed OSDK governance status.
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   display name: 'Validation Digest',
     *
     *   description: Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<
    ManabiCertPrepGovernedArtifact,
    ManabiCertPrepGovernedArtifact.ObjectSet
  > {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ManabiCertPrepGovernedArtifact.Props = keyof ManabiCertPrepGovernedArtifact.Props,
  > = $Osdk.Instance<ManabiCertPrepGovernedArtifact, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ManabiCertPrepGovernedArtifact.Props = keyof ManabiCertPrepGovernedArtifact.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ManabiCertPrepGovernedArtifact extends $InterfaceDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'interface';
  apiName: 'ManabiCertPrepGovernedArtifact';
  __DefinitionMetadata?: {
    objectSet: ManabiCertPrepGovernedArtifact.ObjectSet;
    props: ManabiCertPrepGovernedArtifact.Props;
    linksType: OsdkObjectLinks$ManabiCertPrepGovernedArtifact;
    strictProps: ManabiCertPrepGovernedArtifact.StrictProps;
    apiName: 'ManabiCertPrepGovernedArtifact';
    description: 'Common interface for cloud-itonami/app-itonami-manabi-cert-prep objects governed under charter gates MCP1-MCP7, ADR-2605264400, ADR-2605261045, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).';
    displayName: 'Manabi Cert Prep Governed Artifact';
    implementedBy: [];
    implements: [];
    links: {};
    properties: {
      /**
       *   display name: 'Egress Permitted',
       *
       *   description: Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero unreviewed egress).
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   display name: 'Execution Mode',
       *
       *   description: Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Governance Status',
       *
       *   description: Fail-closed OSDK governance status.
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   display name: 'Validation Digest',
       *
       *   description: Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.interface.ManabiCertPrepGovernedArtifact';
    type: 'interface';
  };
}

export const ManabiCertPrepGovernedArtifact = {
  type: 'interface',
  apiName: 'ManabiCertPrepGovernedArtifact',
  osdkMetadata: $osdkMetadata,
  internalDoNotUseMetadata: {
    rid: 'ri.interface.ManabiCertPrepGovernedArtifact',
  },
} satisfies ManabiCertPrepGovernedArtifact & {
  internalDoNotUseMetadata: { rid: string };
} as ManabiCertPrepGovernedArtifact;
