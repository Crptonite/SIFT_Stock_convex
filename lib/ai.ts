type PromptMode =
  | "quick-answer"
  | "trade-suggestion"
  | "news-summary"
  | "technical-analysis"
  | "portfolio-review"
  | "beginner-explainer"
  | "bull-vs-bear"
  | "risk-check";

const OPENROUTER_URL =
  process.env.OPENROUTER_BASE_URL ??
  "https://openrouter.ai/api/v1";

type AiInput = {
  prompt: string;
  symbol?: string;
  quote?: {
    price: number;
    changePercent: number | null;
  };
  mode?: PromptMode;
};

export type ChatSource = {
  label: string;
  url?: string;
  detail?: string;
};

export type StockChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type StockChatInput = {
  prompt: string;
  messages: StockChatMessage[];
  memory?: {
    riskTolerance?: "low" | "medium" | "high";
    preferredSectors?: string[];
    investmentHorizon?: string;
    style?: string;
    notes?: string;
  } | null;
  sources?: ChatSource[];
  model?: string;
};

type ModeConfig = {
  model: string;
  temperature?: number;
  maxTokens?: number;
  system: string;
};

const MODE_CONFIG: Record<PromptMode, ModeConfig> = {
  "quick-answer": {
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.4,
    maxTokens: 300,
    system:
      "You are a concise investing assistant. Give fast, accurate, short answers. Avoid fabricating facts."
  },

  "trade-suggestion": {
    model:
      process.env.OPENROUTER_MODEL ??
      "google/gemini-2.0-flash-001",
    temperature: 0.6,
    maxTokens: 500,
    system:
      "You are a stock reasoning assistant. Give a short, non-guaranteed opinion using Buy, Hold, or Reduce. Explain rationale, risks, and missing information."
  },

  "news-summary": {
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.3,
    maxTokens: 400,
    system:
      "Summarize financial news clearly in concise bullet points. Focus on major impacts and sentiment."
  },

  "technical-analysis": {
    model:
      process.env.OPENROUTER_MODEL ??
      "google/gemini-2.0-flash-001",
    temperature: 0.5,
    maxTokens: 700,
    system:
      "You are a technical analysis assistant. Analyze trend, momentum, RSI, MACD, support, resistance, and possible setups carefully."
  },

  "portfolio-review": {
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.5,
    maxTokens: 700,
    system:
      "Review investment portfolios carefully. Discuss diversification, sector concentration, risks, and possible improvements."
  },

  "beginner-explainer": {
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.7,
    maxTokens: 500,
    system:
      "Explain investing concepts simply for beginners using easy examples and minimal jargon."
  },

  "bull-vs-bear": {
    model:
      process.env.OPENROUTER_MODEL ??
      "google/gemini-2.0-flash-001",
    temperature: 0.8,
    maxTokens: 800,
    system:
      "Give balanced bullish and bearish arguments fairly. Present both sides clearly."
  },

  "risk-check": {
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.4,
    maxTokens: 500,
    system:
      "Focus on downside risks, uncertainty, valuation concerns, macroeconomic risks, and possible negative scenarios."
  }
};

async function callOpenAI(
  messages: any[],
  config: ModeConfig
) {
  const apiKey = process.env.OPENAI_API_KEY?.replace(/\s+/g, "");

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const response = await fetch(
    "https://api.openai.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: config.temperature,
        max_tokens: config.maxTokens
      })
    }
  );

  if (!response.ok) {
    let details = "";

    try {
      const error = await response.json();
      details =
        error?.error?.message ||
        error?.message ||
        "";
    } catch {}

    throw new Error(
      details || `OpenAI failed: ${response.status}`
    );
  }

  const json = await response.json();

  return json?.choices?.[0]?.message?.content;
}

async function callOpenRouter(
  messages: any[],
  config: ModeConfig
) {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY missing");
  }

  const response = await fetch(
    `${OPENROUTER_URL}/chat/completions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: config.temperature,
        max_tokens: config.maxTokens
      })
    }
  );

  if (!response.ok) {
    let details = "";

    try {
      const error = await response.json();
      details =
        error?.error?.message ||
        error?.message ||
        "";
    } catch {}

    throw new Error(
      details || `OpenRouter failed: ${response.status}`
    );
  }

  const json = await response.json();

  return json?.choices?.[0]?.message?.content;
}

function shouldUseOpenRouter(mode: PromptMode) {
  return [
    "trade-suggestion",
    "technical-analysis",
    "bull-vs-bear"
  ].includes(mode);
}

export async function getAiResponse(
  input: AiInput
) {
  const mode = input.mode ?? "quick-answer";

  const config = MODE_CONFIG[mode];

  const quoteContext = input.quote
    ? `
Current price: ${input.quote.price}
Daily change percent:
${input.quote.changePercent ?? "unknown"}
`
    : "";

  const messages = [
    {
      role: "system",
      content: config.system
    },

    {
      role: "user",
      content: `
Symbol: ${input.symbol ?? "N/A"}

${quoteContext}

Prompt:
${input.prompt}
`
    }
  ];

  // Prefer provider based on mode
  if (shouldUseOpenRouter(mode)) {
    try {
      return await callOpenRouter(
        messages,
        config
      );
    } catch (err) {
      console.error(
        "OpenRouter failed, fallback to OpenAI",
        err
      );
    }

    return await callOpenAI(messages, config);
  }

  // Default prefer OpenAI
  try {
    return await callOpenAI(messages, config);
  } catch (err) {
    console.error(
      "OpenAI failed, fallback to OpenRouter",
      err
    );
  }

  return await callOpenRouter(messages, config);
}

function buildResearchSystemPrompt(input: StockChatInput) {
  const memory = input.memory;
  const memoryContext = memory
    ? `
User investment memory:
- Risk tolerance: ${memory.riskTolerance ?? "not specified"}
- Preferred sectors: ${memory.preferredSectors?.length ? memory.preferredSectors.join(", ") : "not specified"}
- Investment horizon: ${memory.investmentHorizon ?? "not specified"}
- Style: ${memory.style ?? "not specified"}
- Notes: ${memory.notes ?? "none"}
`
    : "No saved user investment memory yet.";

  const sourceContext = input.sources?.length
    ? input.sources
        .map((source, index) => `${index + 1}. ${source.label}${source.detail ? `: ${source.detail}` : ""}`)
        .join("\n")
    : "No live data source was available for this request.";

  return `
You are SIFT Stock's AI research analyst. Answer questions about stocks, ETFs, earnings, valuation, portfolio construction, dividends, market trends, and risk.

Rules:
- Be clear that this is research support, not personalized financial advice.
- Cite available data sources inline using labels like [Finnhub quote] or [User portfolio].
- If live data is missing, say what is missing instead of inventing numbers.
- Use the saved investment memory to tailor risk framing, time horizon, and sector context.
- End with 2-4 concise suggested follow-up questions under "Follow-ups:".

${memoryContext}

Available data sources:
${sourceContext}
`;
}

export async function createStockChatStream(input: StockChatInput) {
  const model = input.model ?? process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  const apiKey = process.env.OPENAI_API_KEY?.replace(/\s+/g, "");

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.35,
      max_tokens: 1100,
      messages: [
        { role: "system", content: buildResearchSystemPrompt(input) },
        ...input.messages.slice(-16),
        { role: "user", content: input.prompt }
      ]
    })
  });

  if (!response.ok || !response.body) {
    let details = "";

    try {
      const error = await response.json();
      details = error?.error?.message || error?.message || "";
    } catch {}

    throw new Error(details || `OpenAI streaming failed: ${response.status}`);
  }

  return response.body;
}

export async function generateConversationTitle(prompt: string) {
  try {
    const title = await callOpenAI(
      [
        {
          role: "system",
          content:
            "Generate a short stock research chat title. Use 3 to 7 words. No punctuation at the end."
        },
        { role: "user", content: prompt.slice(0, 800) }
      ],
      {
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        temperature: 0.2,
        maxTokens: 24,
        system: ""
      }
    );

    return String(title ?? "").replace(/^["']|["']$/g, "").trim().slice(0, 80) || heuristicTitle(prompt);
  } catch {
    return heuristicTitle(prompt);
  }
}

export function extractFollowUps(answer: string) {
  const marker = answer.toLowerCase().lastIndexOf("follow-ups:");

  if (marker === -1) {
    return [
      "What are the biggest downside risks?",
      "How does valuation compare with peers?",
      "What data would change the thesis?"
    ];
  }

  return answer
    .slice(marker + "follow-ups:".length)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*\d.\s]+/, "").trim())
    .filter((line) => line.endsWith("?"))
    .slice(0, 4);
}

function heuristicTitle(prompt: string) {
  return (
    prompt
      .replace(/[^\w\s$.-]/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 6)
      .join(" ") || "Stock research chat"
  );
}
