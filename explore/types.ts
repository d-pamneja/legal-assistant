// types.ts
/* eslint-disable @typescript-eslint/consistent-type-definitions */

/**
 * Static sets of known schema keys that appear across the codebase.
 * Keep these as `const` tuples so consumer code can use them as literal unions.
 */
export const OUTPUT_SCHEMA_KEYS = [
  "result",
  "steps",
  "links",
  "answer",
  "mode",
] as const;
export type OutputSchemaKey = (typeof OUTPUT_SCHEMA_KEYS)[number];

export const INPUT_SCHEMA_KEYS = [
  "chatMessage",
  "chatHistory",
  "steps",
  "research",
] as const;
export type InputSchemaKey = (typeof INPUT_SCHEMA_KEYS)[number];

export const OUTPUT_TYPES = [
  "steps",
  "result",
  "links",
  "answer",
  "mode",
] as const;
export type OutputType = (typeof OUTPUT_TYPES)[number];

export const SCHEME_VALUE_TYPES = ["string", "array", "object"] as const;
export type SchemeValueType = (typeof SCHEME_VALUE_TYPES)[number];

/**
 * Flow keys in your config (e.g. "explore") are arbitrary identifiers.
 * Use FlowKey as a generic string alias for those keys.
 */
export type FlowKey = string;

/**
 * Simple role and mode types used by message objects and flow configs.
 */
export type MessageRole = "user" | "assistant";
export type FlowMode = "sync" | "async";

/**
 * Generic data shapes used by flow execution and messages.
 */
export type FlowOutputData = { [key in OutputType]?: unknown };
export type FlowInputData = { [key in InputSchemaKey]?: unknown };

/**
 * A single step result produced by an executed step.
 */
export type StepResult = {
  stepId: string;
  stepName: string;
  success: boolean;
  data?: Message;
  error?: string;
};

/**
 * Message shape shared between UI and orchestration layers.
 * This merges input/output schema possibilities with chat metadata.
 */
export type Message = FlowOutputData &
  FlowInputData & {
    role: MessageRole;
    content: string;
    research?: string;
    isProcessing?: boolean;
    isTyping?: boolean;
    references?: string[]; // e.g. ids/links to source docs
    steps?: string; // serialized steps or step id refs
    links?: string[];
    answer?: string;
  };

/**
 * Lightweight chat message shapes used by page.tsx UI.
 * exported so UI can import and reuse instead of redefining locally.
 */
export type ChatMessage = { role: MessageRole; content: string };
export type PermanentMessage = ChatMessage;
export type ThinkingMessage = ChatMessage & { streamCompleted?: boolean };

/**
 * Flow configuration shape that mirrors your `config.flows.*` entries.
 * - name: friendly name
 * - workflowId: string (can be env variable at runtime)
 * - mode: "sync" | "async"
 * - expectedOutput: list of OutputType values (e.g. ['answer'])
 * - inputSchema / outputSchema: partial maps from schema key to type
 */
export interface FlowConfig {
  name: string;
  workflowId?: string | null;
  description?: string;
  mode: FlowMode;
  dependsOn?: string[]; // optional list of dependency flow keys
  expectedOutput: OutputType[];
  // allow partial mapping for schema; values are the allowed scheme value types
  inputSchema?: Partial<Record<InputSchemaKey, SchemeValueType>>;
  outputSchema?: Partial<Record<OutputSchemaKey, SchemeValueType>>;
}

/**
 * Top-level config shape that matches your config.js:
 * {
 *   type: "atomic",
 *   flows: { explore: FlowConfig, ... },
 *   api: { endpoint, projectId, apiKey? },
 *   suggestions?: string[]
 * }
 */
export interface LamaticApiConfig {
  endpoint?: string;
  projectId?: string;
  apiKey?: string;
}

export type ConfigType = "atomic" | string;

export interface LamaticConfig {
  type?: ConfigType;
  flows: Record<FlowKey, FlowConfig>;
  api?: LamaticApiConfig;
  suggestions?: string[];
}

/**
 * Result shape returned by orchestrator actions (e.g. executeExploreMode)
 */
export type OrchestratorResult = {
  success: boolean;
  error?: string;
  // mode returned by flow execution: could be 'think', 'generate', 'breach', etc.
  mode?: string;
  answer?: string;
  // allow additional data returned by flows
  data?: FlowOutputData;
};

/**
 * Utility typed helpers
 */
export const isOutputType = (v: string): v is OutputType =>
  (OUTPUT_TYPES as readonly string[]).includes(v);
export const isInputSchemaKey = (v: string): v is InputSchemaKey =>
  (INPUT_SCHEMA_KEYS as readonly string[]).includes(v);
