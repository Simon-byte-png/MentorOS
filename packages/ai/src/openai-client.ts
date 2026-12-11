/**
 * Legacy OpenAI client placeholder kept for import compatibility.
 * Real calls go through `packages/ai` providers (Mock / DeepSeek).
 * Do not add API keys or live OpenAI SDK usage here.
 */
export interface LegacyOpenAIClientPlaceholder {
  status: "legacy-placeholder";
  note: string;
}

export function createOpenAIClientPlaceholder(): LegacyOpenAIClientPlaceholder {
  return {
    status: "legacy-placeholder",
    note:
      "MentorOS 当前采用 provider abstraction，DeepSeek 是第一优先真实 provider，OpenAI 未来可作为另一个 provider。"
  };
}
