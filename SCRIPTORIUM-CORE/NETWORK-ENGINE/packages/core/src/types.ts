/**
 * Core Domain Types & Abstractions
 * Proporciona los contratos, primitivas y mecanismos de extensión genéricos (Modo AGI).
 * Implementa Type-Level Programming y Phantom Types para inyección de semánticas.
 */

export type UniverseId = string & { readonly __brand: unique symbol };
export type PluginId = string & { readonly __brand: unique symbol };
export type AppId = string & { readonly __brand: unique symbol };

export function createUniverseId(id: string): UniverseId {
  return id as UniverseId;
}

export function createAppId(id: string): AppId {
  return id as AppId;
}

export type CoreEventBase<TType extends string, TPayload> = {
  type: TType;
  payload: TPayload;
  timestamp: number;
};

export type AnyEvent = CoreEventBase<string, unknown>;

export interface LanguageSemantics<
  TContext extends Record<string, unknown>,
  TEvent extends AnyEvent,
> {
  readonly _phantomContext?: TContext;
  readonly _phantomEvent?: TEvent;
}

export type InferContext<TSemantics> =
  TSemantics extends LanguageSemantics<infer C, any> ? C : never;

export type InferEvent<TSemantics> =
  TSemantics extends LanguageSemantics<any, infer E> ? E : never;

export type PluginCapabilities = {
  canInfer: boolean;
  canPersist: boolean;
  canVisualize: boolean;
};

export interface ProtocolService<TCapability extends string = string> {
  readonly capability: TCapability;
}

export interface CapabilityServiceRegistry {}

export type Capability = keyof CapabilityServiceRegistry & string;

export type ServiceOf<TCapability extends Capability> =
  CapabilityServiceRegistry[TCapability];

export interface NetworkPlugin<
  TSemantics extends LanguageSemantics<any, any>,
  TConfig extends Record<string, unknown> = {},
  TProvides extends Capability = never,
> {
  readonly id: PluginId;
  readonly capabilities: PluginCapabilities;
  install<const TOptions extends TConfig>(options: TOptions): void;
  isInstalled(): this is NetworkPlugin<TSemantics, TConfig, TProvides> & {
    installed: true;
  };
  provides?(): ServiceOf<TProvides>;
}

export type AnyNetworkPlugin<TSemantics extends LanguageSemantics<any, any>> =
  NetworkPlugin<TSemantics, any, Capability>;

export type SemVer = `${number}.${number}.${number}`;

export type AppStatus =
  | { state: "STOPPED" }
  | { state: "RUNNING"; startedAt: number }
  | { state: "FAILED"; error: Error };

export interface AppManifest<TId extends string, TVersion extends SemVer> {
  readonly id: AppId;
  readonly rawId: TId;
  readonly name: string;
  readonly version: TVersion;
  readonly description?: string;
}

export interface App<
  TConfig extends Record<string, unknown>,
  TId extends string,
  TVersion extends SemVer,
> {
  readonly manifest: AppManifest<TId, TVersion>;
  readonly status: AppStatus;
  init(config: TConfig): Promise<void> | void;
  run(): Promise<void> | void;
  isRunning(): this is App<TConfig, TId, TVersion> & {
    status: { state: "RUNNING" };
  };
}

export type ExtractAppConfig<TApp> =
  TApp extends App<infer C, any, any> ? C : never;

export type AppRegistry<TApps extends readonly App<any, any, any>[]> = {
  [K in TApps[number]["manifest"]["rawId"]]: Extract<
    TApps[number],
    { manifest: { rawId: K } }
  >;
};

export * from "./llm-types";
