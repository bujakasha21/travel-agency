import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { routing, type Locale } from "@/i18n/routing";
import { buildTools } from "@/lib/ai/tools";
import { systemPrompt } from "@/lib/ai/system-prompt";
import { demoResponse } from "@/lib/ai/demo";
import { rateLimit } from "@/lib/rate-limit";
import { todayISO } from "@/lib/schedule";

export const maxDuration = 60;

const bodySchema = z.object({
  messages: z.array(z.custom<UIMessage>((m) => typeof m === "object" && m !== null && "role" in m && "parts" in m)).min(1).max(40),
  locale: z.enum(routing.locales).default("bs"),
});

export async function POST(req: Request) {
  // 20 poruka / 10 min po IP-u. U memoriji = samo jedna instanca; u produkciji Upstash Redis (@upstash/ratelimit).
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const limit = rateLimit(`chat:${ip}`, 20, 10 * 60_000);
  if (!limit.ok) {
    return Response.json(
      { error: "rate_limit" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const { messages, locale } = parsed.data as { messages: UIMessage[]; locale: Locale };

  if (!process.env.ANTHROPIC_API_KEY) return demoResponse(messages, locale);

  const tools = buildTools(locale);
  const result = streamText({
    model: anthropic(process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5"),
    system: systemPrompt(locale, todayISO()),
    messages: await convertToModelMessages(messages, { tools, ignoreIncompleteToolCalls: true }),
    tools,
    // Sonnet 5.5 ne prihvata temperature ni prisilni tool_choice — ostavljamo podrazumijevano (auto).
    stopWhen: stepCountIs(6),
    maxOutputTokens: 2000,
    abortSignal: req.signal,
  });

  return result.toUIMessageStreamResponse({
    onError: () => "error",
  });
}
