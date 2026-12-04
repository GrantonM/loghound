export type ProviderId =
  | "openrouter"
  | "openai"
  | "gemini"
  | "anthropic"
  | "groq"
  | "deepseek"
  | "mistral"
  | "together"
  | "xai"
  | "ollama"
  | "lmstudio"
  | "custom";

export interface ProviderPreset {
  id: ProviderId;
  label: string;
  baseUrl: string;
  requiresKey: boolean;
  defaultModel: string;
  suggestedModels: string[];
  keyUrl?: string;
  isLocal?: boolean;
}

export const PROVIDER_PRESETS: Record<ProviderId, ProviderPreset> = {
  openrouter: {
    id: "openrouter",
    label: "OpenRouter (Multi-Model Gateway)",
    baseUrl: "https://openrouter.ai/api/v1",
    requiresKey: true,
    defaultModel: "google/gemma-2-9b-it:free",
    suggestedModels: [
      "google/gemma-2-9b-it:free",
      "google/gemini-2.5-flash",
      "meta-llama/llama-3-8b-instruct:free",
      "deepseek/deepseek-chat",
    ],
    keyUrl: "https://openrouter.ai/keys",
  },
  openai: {
    id: "openai",
    label: "OpenAI Official",
    baseUrl: "https://api.openai.com/v1",
    requiresKey: true,
    defaultModel: "gpt-4o-mini",
    suggestedModels: ["gpt-4o-mini", "gpt-4o", "o3-mini"],
    keyUrl: "https://platform.openai.com/api-keys",
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    requiresKey: true,
    defaultModel: "gemini-2.5-flash",
    suggestedModels: ["gemini-2.5-flash", "gemini-2.5-pro"],
    keyUrl: "https://aistudio.google.com/apikey",
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic Claude",
    baseUrl: "https://api.anthropic.com/v1",
    requiresKey: true,
    defaultModel: "claude-3-5-sonnet-latest",
    suggestedModels: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
    keyUrl: "https://console.anthropic.com/settings/keys",
  },
  groq: {
    id: "groq",
    label: "Groq (Ultra-Fast Inference)",
    baseUrl: "https://api.groq.com/openai/v1",
    requiresKey: true,
    defaultModel: "llama-3.3-70b-versatile",
    suggestedModels: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
    keyUrl: "https://console.groq.com/keys",
  },
  deepseek: {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    requiresKey: true,
    defaultModel: "deepseek-chat",
    suggestedModels: ["deepseek-chat", "deepseek-reasoner"],
    keyUrl: "https://platform.deepseek.com/api_keys",
  },
  mistral: {
    id: "mistral",
    label: "Mistral AI",
    baseUrl: "https://api.mistral.ai/v1",
    requiresKey: true,
    defaultModel: "mistral-small-latest",
    suggestedModels: ["mistral-small-latest", "mistral-large-latest", "codestral-latest"],
    keyUrl: "https://console.mistral.ai/api-keys/",
  },
  together: {
    id: "together",
    label: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    requiresKey: true,
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    suggestedModels: ["meta-llama/Llama-3.3-70B-Instruct-Turbo", "Qwen/Qwen2.5-72B-Instruct-Turbo"],
    keyUrl: "https://api.together.xyz/settings/api-keys",
  },
  xai: {
    id: "xai",
    label: "xAI (Grok)",
    baseUrl: "https://api.x.ai/v1",
    requiresKey: true,
    defaultModel: "grok-2-latest",
    suggestedModels: ["grok-2-latest", "grok-beta"],
    keyUrl: "https://console.x.ai/",
  },
  ollama: {
    id: "ollama",
    label: "Local — Ollama (No Key Needed)",
    baseUrl: "http://localhost:11434/v1",
    requiresKey: false,
    defaultModel: "llama3.2",
    suggestedModels: ["llama3.2", "qwen2.5-coder", "deepseek-r1", "mistral"],
    isLocal: true,
  },
  lmstudio: {
    id: "lmstudio",
    label: "Local — LM Studio (No Key Needed)",
    baseUrl: "http://localhost:1234/v1",
    requiresKey: false,
    defaultModel: "local-model",
    suggestedModels: ["local-model"],
    isLocal: true,
  },
  custom: {
    id: "custom",
    label: "Custom OpenAI-Compatible Endpoint",
    baseUrl: "http://localhost:8080/v1",
    requiresKey: false,
    defaultModel: "default",
    suggestedModels: ["default"],
    isLocal: true,
  },
};

/**
 * Automatically infers the provider from a pasted API key prefix.
 * Returns null if the prefix is generic or unrecognized.
 */
export function detectProviderFromKey(apiKey: string): ProviderId | null {
  const k = apiKey.trim();
  if (!k) return null;
  if (k.startsWith("sk-or-")) return "openrouter";
  if (k.startsWith("sk-ant-")) return "anthropic";
  if (k.startsWith("AIzaSy")) return "gemini";
  if (k.startsWith("gsk_")) return "groq";
  if (k.startsWith("xai-")) return "xai";
  if (k.startsWith("sk-proj-") || k.startsWith("sk-")) return "openai";
  return null;
}

export function isLocalBaseUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith("http://localhost") ||
    lower.startsWith("http://127.0.0.1") ||
    lower.startsWith("http://0.0.0.0") ||
    lower.startsWith("http://[::1]")
  );
}
