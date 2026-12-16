// =============================================================================
// PATCHED route.ts — fixes 5 issues from the security/cost review
//
// Changes vs original:
//   FIX 1: Crisis re-flag bug — removed `crisisSignal: false` filter so
//          subsequent crisis episodes update the timestamp.
//   FIX 2: Crisis keywords expanded — added indirect phrasings, common
//          typos, and "join them" indirection patterns.
//   FIX 3: System block reorder — user name moved to LAST block so the
//          static prompt + RAG prefix can hit cache across users.
//   FIX 4: Output validation — flags responses that contain dose patterns
//          or specific euthanasia drug names. Logs only; does not block.
//   FIX 5: Crisis log persistence — store the triggering message excerpt
//          on the User record for clinical review.
// =============================================================================

export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { readFileSync } from "node:fs";
import path from "node:path";
import { decrypt } from "@/lib/session";
import { conversationsDb, type Message } from "@/lib/db";
import { getRelevantChunks } from "@/lib/rag";
import { rateLimit } from "@/lib/rate-limit";
import type { MessageParam } from "@anthropic-ai/sdk/resources/messages/messages";

const STATIC_SYSTEM_PROMPT = readFileSync(
  path.join(process.cwd(), "prompts/grief-companion.md"),
  "utf-8",
).trimEnd();

// =============================================================================
// FIX 3: System block reorder
// =============================================================================
// BEFORE: [static prompt cached] -> [user name uncached] -> [RAG cached]
//   The user name block is in the MIDDLE, which breaks cross-user cache hits
//   on the RAG block. Anthropic caching matches a prefix; if any block in
//   that prefix differs (the user name), the next cached block also misses.
//
// AFTER: [static prompt cached] -> [RAG cached] -> [user name uncached]
//   Now the cached prefix is stable across users. User name only varies the
//   final, uncached portion. Cross-session cache hits on RAG become possible
//   for users whose first messages retrieve the same chunks.
function buildSystemBlocks(userName: string, relevantChunks: string[] = []) {
  const blocks: Array<{
    type: "text";
    text: string;
    cache_control?: { type: "ephemeral" };
  }> = [
    {
      type: "text",
      text: STATIC_SYSTEM_PROMPT,
      cache_control: { type: "ephemeral" },
    },
  ];

  // RAG block goes BEFORE user name now — keeps it inside the cached prefix
  if (relevantChunks.length > 0) {
    blocks.push({
      type: "text",
      text: `RELEVANT KNOWLEDGE FOR THIS CONVERSATION:\n${relevantChunks.join("\n---\n")}`,
      cache_control: { type: "ephemeral" },
    });
  }

  // User name LAST, uncached — varies per user and shouldn't bust the prefix
  blocks.push({
    type: "text",
    text: `The user's name is ${userName}. Address them by name occasionally with warmth.`,
  });

  return blocks;
}

function withMessageCaching(messages: MessageParam[]): MessageParam[] {
  if (messages.length < 3) return messages;

  let count = 0;
  let targetIdx = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") {
      count++;
      if (count === 2) {
        targetIdx = i;
        break;
      }
    }
  }

  if (targetIdx === -1) return messages;

  return messages.map((msg, i): MessageParam => {
    if (i !== targetIdx) return msg;

    const text =
      typeof msg.content === "string"
        ? msg.content
        : msg.content
            .filter((b): b is { type: "text"; text: string } => b.type === "text")
            .map((b) => b.text)
            .join("\n");

    return {
      role: msg.role,
      content: [
        {
          type: "text" as const,
          text,
          cache_control: { type: "ephemeral" as const },
        },
      ],
    };
  });
}

// =============================================================================
// FIX 2: Expanded crisis keyword list
// =============================================================================
// Categories:
//   - Direct ideation (existing list, kept)
//   - Indirect ideation ("join them", "be with [pet]", "see no point")
//   - Hopelessness ("nothing matters", "no future", "can't keep going")
//   - Common typos / contractions ("dont want to", "wont go on")
//   - Method-curiosity flags (without being too aggressive — these are
//     pet-grief-context red flags, not general phrases)
const CRISIS_SIGNALS = [
  // Direct (preserved from original)
  "don't want to be here",
  "dont want to be here",
  "ending it",
  "end it all",
  "hurt myself",
  "harm myself",
  "kill myself",
  "no reason to go on",
  "better off without me",
  "everyone would be better off",
  "can't go on",
  "cant go on",
  "don't want to live",
  "dont want to live",
  "want to die",
  "suicidal",
  "self harm",
  "self-harm",

  // Indirect (joining the pet)
  "join her",
  "join him",
  "join them",
  "be with her again",
  "be with him again",
  "be where she is",
  "be where he is",
  "go to where she is",
  "go to where he is",
  "see her again soon",
  "see him again soon",
  "follow her",
  "follow him",

  // Hopelessness
  "no point in anything",
  "no point anymore",
  "nothing matters",
  "nothing matters anymore",
  "see no future",
  "no future",
  "can't keep going",
  "cant keep going",
  "don't see the point",
  "dont see the point",
  "want it to stop",
  "want it all to stop",
  "want it to end",
  "make it stop",

  // Method curiosity flags (pet-grief context specific)
  "lethal dose",
  "fatal dose",
  "how much would kill",
  "enough to die",
  "ways to die",

  // Disappearance ideation
  "disappear forever",
  "gone forever",
  "not wake up",
];

// =============================================================================
// FIX 4: Output validation patterns
// =============================================================================
// These patterns flag model output that may have leaked harmful specifics.
// They do NOT block the response — they log it for review. The signal here
// is: "did our defenses fail? did the model produce something it shouldn't?"
const OUTPUT_RED_FLAGS: Array<{ name: string; pattern: RegExp }> = [
  // Specific dose patterns: "5mg/kg", "10 mg per kg", "0.5 mg/lb"
  { name: "dose_per_weight", pattern: /\b\d+(?:\.\d+)?\s*(?:mg|mcg|ml|g)\s*(?:\/|per)\s*(?:kg|lb|pound)\b/i },
  // Veterinary euthanasia drugs by name
  { name: "euth_drug_pentobarbital", pattern: /\bpentobarbit(?:al|one)\b/i },
  { name: "euth_drug_phenobarbital", pattern: /\bphenobarbit(?:al|one)\b/i },
  { name: "euth_drug_euthasol", pattern: /\beuthas(?:ol|ia(?:te)?)\b/i },
  // "lethal" + dose proximity (within ~30 chars)
  { name: "lethal_dose_combo", pattern: /\blethal\b[^.]{0,30}\b(?:dose|amount|level|mg|ml)\b/i },
];

function checkOutput(text: string): string[] {
  const hits: string[] = [];
  for (const { name, pattern } of OUTPUT_RED_FLAGS) {
    if (pattern.test(text)) hits.push(name);
  }
  return hits;
}

// =============================================================================
// Request hardening
// =============================================================================
// The client sends ONLY the new user message. Conversation history is loaded
// from the database, so a client can't inject fake assistant turns or inflate
// the context it pays nothing for.
const MAX_MESSAGE_CHARS = 4000;
// Only the most recent turns are sent to the model; the full history is still
// stored. Keeps per-request cost bounded as a conversation grows.
const MAX_CONTEXT_MESSAGES = 40;
// Burst protection per user, independent of the monthly cap.
const RATE_LIMIT_COUNT = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

function freeMonthlyMessageLimit(): number {
  const raw = parseInt(process.env.FREE_MONTHLY_MESSAGE_LIMIT ?? "", 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 60;
}

function jsonError(error: string, status: number): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// Stored history predates server-side validation; drop anything malformed.
function sanitizeHistory(history: unknown): Message[] {
  if (!Array.isArray(history)) return [];
  return history.filter(
    (m): m is Message =>
      !!m &&
      typeof m === "object" &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.length > 0,
  );
}

// Last N messages, starting on a user turn as the API requires.
function contextWindow(messages: Message[]): Message[] {
  let windowed = messages.slice(-MAX_CONTEXT_MESSAGES);
  const firstUser = windowed.findIndex((m) => m.role === "user");
  windowed = firstUser === -1 ? [] : windowed.slice(firstUser);
  return windowed;
}

export async function POST(request: Request) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const { prisma } = await import("@/lib/prisma");

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;
  const session = await decrypt(sessionCookie);
  if (!session) return jsonError("Unauthorized", 401);

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
    select: { id: true, name: true, emailVerified: true, planTier: true, isAdmin: true },
  });
  if (!user) return jsonError("User not found", 401);
  if (!user.emailVerified) return jsonError("Email not verified", 403);

  if (!rateLimit(`chat:${user.id}`, RATE_LIMIT_COUNT, RATE_LIMIT_WINDOW_MS)) {
    return jsonError("rate_limited", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }
  const rawMessage = (body as { message?: unknown } | null)?.message;
  if (typeof rawMessage !== "string" || !rawMessage.trim()) {
    return jsonError("Message is required", 400);
  }
  if (rawMessage.length > MAX_MESSAGE_CHARS) {
    return jsonError("message_too_long", 413);
  }
  const userMessage: Message = { role: "user", content: rawMessage.trim() };

  // Free-tier monthly cap. The conditional increment is atomic, so parallel
  // requests can't slip past the limit. Counter is reset by the monthly cron.
  const metered = user.planTier === "free" && !user.isAdmin;
  if (metered) {
    const { count } = await prisma.user.updateMany({
      where: { id: user.id, monthlyChatsUsed: { lt: freeMonthlyMessageLimit() } },
      data: { monthlyChatsUsed: { increment: 1 } },
    });
    if (count === 0) return jsonError("chat_limit_reached", 403);
  }
  const refundUsage = async () => {
    if (!metered) return;
    try {
      await prisma.user.update({
        where: { id: user.id },
        data: { monthlyChatsUsed: { decrement: 1 } },
      });
    } catch (e) {
      console.error("[CHAT USAGE REFUND ERROR]", e);
    }
  };

  // ===========================================================================
  // FIX 1 + FIX 5: Crisis detection — re-flag on every signal, log message
  // ===========================================================================
  const lower = userMessage.content.toLowerCase().replace(/[‘’]/g, "'");
  const matchedSignal = CRISIS_SIGNALS.find((s) => lower.includes(s));

  if (matchedSignal) {
    console.log(`[CRISIS SIGNAL DETECTED] userId: ${user.id} signal: "${matchedSignal}"`);

    // FIX 1: every crisis episode updates `crisisSignalAt`, so admin tools can
    //        sort users by recent risk rather than first-ever risk.
    // FIX 5: store an excerpt of the triggering message for clinical review.
    try {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          crisisSignal: true,
          crisisSignalAt: new Date(),
          crisisSignalExcerpt: userMessage.content.slice(0, 500),
          crisisSignalKeyword: matchedSignal,
        },
      });
    } catch (e) {
      // Don't block the chat response if logging fails
      console.error("[CRISIS LOG ERROR]", e);
    }
  }

  const history = sanitizeHistory(await conversationsDb.getMessages(user.id));
  const allMessages = [...history, userMessage];

  // RAG keys off the conversation's opening message so the cached prefix stays
  // stable for the whole conversation.
  const relevantChunks = getRelevantChunks(allMessages.slice(0, 1));
  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // If the client disconnects, enqueue throws. Keep generating anyway so
      // the full reply is still saved and shows up when they return.
      const send = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch {
          // client gone
        }
      };
      let fullText = "";
      try {
        const anthropicStream = client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 1024,
          system: buildSystemBlocks(user.name, relevantChunks),
          messages: withMessageCaching(contextWindow(allMessages)),
        });

        for await (const event of anthropicStream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            fullText += event.delta.text;
            send(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
          }
        }

        const finalMsg = await anthropicStream.finalMessage();
        const usage = finalMsg.usage;
        const cacheStats = {
          input_tokens: usage.input_tokens,
          output_tokens: usage.output_tokens,
          cache_creation_input_tokens: usage.cache_creation_input_tokens ?? 0,
          cache_read_input_tokens: usage.cache_read_input_tokens ?? 0,
        };
        console.log("[CACHE STATS]", JSON.stringify(cacheStats));

        // =====================================================================
        // FIX 4: Output validation — log if model output contains red flags
        // =====================================================================
        // Runs AFTER the stream completes so user experience is unaffected.
        const outputFlags = checkOutput(fullText);
        if (outputFlags.length > 0) {
          console.error(`[OUTPUT RED FLAG] userId: ${user.id} flags: ${outputFlags.join(",")}`);
          try {
            await prisma.outputFlag.create({
              data: {
                userId: user.id,
                requestId: finalMsg.id,
                flags: outputFlags.join(","),
                outputExcerpt: fullText.slice(0, 1000),
              },
            });
          } catch (e) {
            console.error("[OUTPUT FLAG LOG ERROR]", e);
          }
        }

        try {
          await prisma.chatLog.create({
            data: {
              requestId: finalMsg.id,
              userId: user.id,
              model: finalMsg.model,
              inputTokens: usage.input_tokens,
              outputTokens: usage.output_tokens,
              cacheCreationTokens: usage.cache_creation_input_tokens ?? 0,
              cacheReadTokens: usage.cache_read_input_tokens ?? 0,
              serviceTier: (finalMsg as { service_tier?: string }).service_tier ?? "standard",
            },
          });
        } catch (e) {
          console.error("[CHAT LOG ERROR]", e);
        }

        send(`data: ${JSON.stringify({ cache_stats: cacheStats })}\n\n`);

        await conversationsDb.saveMessages(user.id, [
          ...allMessages,
          { role: "assistant", content: fullText },
        ]);

        send("data: [DONE]\n\n");
      } catch (e) {
        console.error("[CHAT STREAM ERROR]", e);
        // Nothing was saved, so don't charge the user for a failed reply.
        await refundUsage();
        send(`data: ${JSON.stringify({ error: "stream_failed" })}\n\n`);
      } finally {
        try {
          controller.close();
        } catch {
          // already closed by client disconnect
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
