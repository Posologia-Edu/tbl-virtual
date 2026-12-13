// Shared AI provider orchestration for edge functions that call an LLM.
// Tries the configured external API keys (ai_api_keys table) in a preferred
// order. There is no platform fallback: if every key fails, the call fails.

export interface AIResult {
  content: string;
  provider: string;
  model: string;
  tokensInput: number;
  tokensOutput: number;
  toolArguments?: string;
}

interface ProviderConfig {
  url: string;
  model: string;
  isAnthropic?: boolean;
}

export const PROVIDER_CONFIGS: Record<string, ProviderConfig> = {
  openai: {
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini",
  },
  anthropic: {
    url: "https://api.anthropic.com/v1/messages",
    model: Deno.env.get("AI_MODEL_ANTHROPIC") ?? "claude-sonnet-5-5",
    isAnthropic: true,
  },
  openrouter: {
    url: "https://openrouter.ai/api/v1/chat/completions",
    model: Deno.env.get("AI_MODEL_OPENROUTER") ?? "google/gemini-3.1-pro-preview",
  },
  google: {
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: Deno.env.get("AI_MODEL_GOOGLE") ?? "gemini-3.1-pro-preview",
  },
};

export const DEFAULT_PROVIDER_ORDER = ["anthropic", "google", "openai", "openrouter"];

export async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      throw new Error("PROVIDER_TIMEOUT");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

interface ChatOptions {
  model?: string;
  jsonMode?: boolean;
  tools?: any[];
  toolChoice?: any;
  timeoutMs?: number;
}

export async function tryExternalProvider(
  provider: string,
  apiKey: string,
  messages: any[],
  options: ChatOptions = {},
): Promise<AIResult | null> {
  const config = PROVIDER_CONFIGS[provider];
  if (!config) return null;

  try {
    const isAnthropic = !!config.isAnthropic;

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (isAnthropic) {
      headers["x-api-key"] = apiKey;
      headers["anthropic-version"] = "2023-06-01";
    } else {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    let body: any;
    if (isAnthropic) {
      body = {
        model: options.model ?? config.model,
        // Reasoning counts against max_tokens; with 8192 the model spent it all thinking
        // (stop_reason=max_tokens, no text). Leave room and keep effort moderate.
        max_tokens: 16000,
        output_config: { effort: Deno.env.get("AI_EFFORT_ANTHROPIC") ?? "medium" },
        system: messages.find((m: any) => m.role === "system")?.content || "",
        messages: messages.filter((m: any) => m.role !== "system"),
      };
    } else {
      body = { model: options.model ?? config.model, messages };
      if (options.jsonMode) body.response_format = { type: "json_object" };
      if (options.tools) {
        body.tools = options.tools;
        if (options.toolChoice) body.tool_choice = options.toolChoice;
      }
    }

    console.log(`[AI] Trying provider: ${provider}`);
    const res = await fetchWithTimeout(config.url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }, options.timeoutMs ?? 25000);

    if (!res.ok) {
      const t = await res.text();
      console.error(`[AI] ${provider} failed (${res.status}): ${t}`);
      return null;
    }

    const data = await res.json();

    let content: string | null = null;
    let toolArguments: string | undefined;
    let tokensInput = 0;
    let tokensOutput = 0;

    if (isAnthropic) {
      // The reply may start with non-text blocks (e.g. thinking), so join every text block.
      content = (data.content ?? [])
        .filter((b: any) => b?.type === "text" && b.text)
        .map((b: any) => b.text)
        .join("") || null;
      if (!content) {
        console.error(`[AI] anthropic returned no text (stop_reason=${data.stop_reason}, blocks=${(data.content ?? []).map((b: any) => b?.type).join(",")})`);
      }
      tokensInput = data.usage?.input_tokens ?? 0;
      tokensOutput = data.usage?.output_tokens ?? 0;
    } else {
      const msg = data.choices?.[0]?.message;
      content = msg?.content || null;
      toolArguments = msg?.tool_calls?.[0]?.function?.arguments;
      tokensInput = data.usage?.prompt_tokens ?? 0;
      tokensOutput = data.usage?.completion_tokens ?? 0;
    }

    if (!content && !toolArguments) {
      if (!isAnthropic) console.error(`[AI] ${provider} returned an empty response`);
      return null;
    }

    return { content: content || "", provider, model: options.model ?? config.model, tokensInput, tokensOutput, toolArguments };
  } catch (e) {
    console.error(`[AI] ${provider} error:`, e);
    return null;
  }
}

// The Lovable AI gateway is intentionally disabled: only the teacher's own
// external keys (ai_api_keys) may be used. Kept as a stub so callers fail with
// a clear, recognizable error instead of silently using the platform model.
export async function tryLovableAI(
  _messages: any[],
  _options: ChatOptions & { model?: string } = {},
): Promise<AIResult> {
  throw new Error("NO_PROVIDER_AVAILABLE");
}

export async function getConfiguredApiKeys(supabaseClient: any): Promise<{ provider: string; api_key: string }[]> {
  const { data, error } = await supabaseClient.from("ai_api_keys").select("provider, api_key");
  if (error) throw error;
  return data ?? [];
}
