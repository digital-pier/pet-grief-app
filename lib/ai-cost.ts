export interface TokenUsageLike {
  model?: string;
  inputTokens: number;
  outputTokens: number;
  cacheCreationTokens: number;
  cacheReadTokens: number;
}

interface ModelRatesPerMillion {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
}

// Estimated Anthropic API list rates (USD per 1M tokens).
const SONNET_RATES: ModelRatesPerMillion = {
  input: 3.0,
  output: 15.0,
  cacheWrite: 3.75,
  cacheRead: 0.3,
};

const OPUS_RATES: ModelRatesPerMillion = {
  input: 15.0,
  output: 75.0,
  cacheWrite: 18.75,
  cacheRead: 1.5,
};

const HAIKU_RATES: ModelRatesPerMillion = {
  input: 0.8,
  output: 4.0,
  cacheWrite: 1.0,
  cacheRead: 0.08,
};

function ratesForModel(model?: string): ModelRatesPerMillion {
  const m = (model ?? "").toLowerCase();
  if (m.includes("opus")) return OPUS_RATES;
  if (m.includes("haiku")) return HAIKU_RATES;
  return SONNET_RATES;
}

export function estimateChatCostUsd(usage: TokenUsageLike): number {
  const rates = ratesForModel(usage.model);
  return (
    (usage.inputTokens * rates.input +
      usage.outputTokens * rates.output +
      usage.cacheCreationTokens * rates.cacheWrite +
      usage.cacheReadTokens * rates.cacheRead) /
    1_000_000
  );
}

export function calculateCacheHitRate(inputTokens: number, cacheReadTokens: number): number {
  const totalInput = inputTokens + cacheReadTokens;
  if (totalInput <= 0) return 0;
  return (cacheReadTokens / totalInput) * 100;
}

export function formatUsd(amount: number): string {
  if (amount > 0 && amount < 0.01) {
    return `$${amount.toFixed(4)}`;
  }
  return `$${amount.toFixed(2)}`;
}
