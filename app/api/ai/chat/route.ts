import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createStockChatStream, extractFollowUps, generateConversationTitle, type ChatSource } from "@/lib/ai";
import { requireAppUser } from "@/lib/convex-server";
import { getQuote } from "@/lib/market";

function extractTickers(prompt: string) {
  const matches = prompt.match(/\b[A-Z]{1,5}\b|\$[A-Za-z]{1,5}\b/g) ?? [];
  return Array.from(new Set(matches.map((match) => match.replace("$", "").toUpperCase()))).slice(0, 4);
}

async function collectMarketSources(prompt: string) {
  const sources: ChatSource[] = [];
  const tickers = extractTickers(prompt);

  for (const ticker of tickers) {
    try {
      const quote = await getQuote(ticker);
      if (quote.c > 0) {
        sources.push({
          label: `Finnhub quote ${ticker}`,
          detail: `Last price ${quote.c}, day change ${quote.dp ?? "unknown"}%, previous close ${quote.pc}`
        });
      }
    } catch {
      sources.push({
        label: `Finnhub quote ${ticker}`,
        detail: "Live quote unavailable in this environment."
      });
    }
  }

  return sources;
}

function streamOpenAIResponse(
  upstream: ReadableStream<Uint8Array>,
  onDone: (answer: string) => Promise<void>
) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let answer = "";

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.getReader();

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) {
              continue;
            }

            const payload = line.slice(6).trim();
            if (!payload || payload === "[DONE]") {
              continue;
            }

            try {
              const json = JSON.parse(payload);
              const content = json?.choices?.[0]?.delta?.content;

              if (content) {
                answer += content;
                controller.enqueue(encoder.encode(content));
              }
            } catch {}
          }
        }
      } catch (error) {
        controller.enqueue(encoder.encode(`\n\n${error instanceof Error ? error.message : "Streaming failed."}`));
      } finally {
        await onDone(answer);
        controller.close();
      }
    }
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const prompt = String(body?.prompt ?? "").trim();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    const { clerkId, convex } = await requireAppUser();
    const conversationId = body?.conversationId
      ? (String(body.conversationId) as Id<"aiConversations">)
      : await convex.mutation(api.aiChat.createConversation, {
          clerkId,
          title: await generateConversationTitle(prompt),
          model: body?.model
        });

    const [conversationData, memory, portfolioData, marketSources] = await Promise.all([
      convex.query(api.aiChat.getConversation, { clerkId, conversationId }),
      convex.query(api.aiChat.getResearchMemory, { clerkId }),
      convex.query(api.researchWorkspace.listPortfolio, { clerkId }).catch(() => null),
      collectMarketSources(prompt)
    ]);

    const userPortfolioSources: ChatSource[] = portfolioData?.positions?.length
      ? [
          {
            label: "User portfolio",
            detail: `${portfolioData.positions.length} recorded positions; market value ${portfolioData.summary.marketValue.toFixed(2)}`
          }
        ]
      : [];
    const sources = [...marketSources, ...userPortfolioSources];

    await convex.mutation(api.aiChat.addMessage, {
      clerkId,
      conversationId,
      role: "user",
      content: prompt,
      sources: [],
      followUps: []
    });

    const upstream = await createStockChatStream({
      prompt,
      messages: conversationData.messages.map((message) => ({
        role: message.role,
        content: message.content
      })),
      memory: memory
        ? {
            riskTolerance: memory.riskTolerance,
            preferredSectors: memory.preferredSectors,
            investmentHorizon: memory.investmentHorizon,
            style: memory.style,
            notes: memory.notes
          }
        : null,
      sources,
      model: body?.model
    });

    const stream = streamOpenAIResponse(upstream, async (answer) => {
      if (!answer.trim()) {
        return;
      }

      await convex.mutation(api.aiChat.addMessage, {
        clerkId,
        conversationId,
        role: "assistant",
        content: answer,
        sources,
        followUps: extractFollowUps(answer)
      });
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Conversation-Id": conversationId
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate AI response.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
