import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { addOne, getDoc } from "@/lib/firestore-rest";
import { TRAINING_SESSION_KNOWLEDGE, ageGroupContext } from "@/lib/session-maker/coaching";
import { SESSION_RULES, SESSION_SCHEMA, parseRequest, userPrompt } from "@/lib/session-maker/schema";

export const runtime = "nodejs";
export const maxDuration = 180;

const DAILY_LIMIT = 8;

const SITE_LIMIT = 300; // everybody together: a ceiling on the AI bill

const usagePaths = (req: NextRequest) => {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  return { person: `sessionMakerUsage/${day}_${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`, site: `sessionMakerUsage/${day}_all` };
};
const usedToday = async (path: string) => Number((await getDoc(path))?.data.count ?? 0);

export async function POST(req: NextRequest) {
  const request = parseRequest(await req.json().catch(() => null));
  if (!request) return NextResponse.json({ error: "Tell us what you want to work on, in a few words." }, { status: 400 });

  const usage = usagePaths(req);
  try {
    const [person, site] = await Promise.all([usedToday(usage.person), usedToday(usage.site)]);
    if (person >= DAILY_LIMIT) return NextResponse.json({ error: "You've made 8 sessions today. Come back tomorrow for more." }, { status: 429 });
    if (site >= SITE_LIMIT) {
      console.error("[session-maker] site limit reached");
      return NextResponse.json({ error: "A lot of coaches are planning today. Please come back tomorrow." }, { status: 429 });
    }
  } catch (err) {
    console.error("[session-maker] usage check failed:", err);
  }

  try {
    const stream = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }).messages.stream({
      model: "claude-sonnet-5-6",
      max_tokens: 20000,
      output_config: { effort: "low", format: { type: "json_schema", schema: SESSION_SCHEMA } },
      system: [
        { type: "text", text: `${TRAINING_SESSION_KNOWLEDGE}\n\n${SESSION_RULES}`, cache_control: { type: "ephemeral" } },
        { type: "text", text: ageGroupContext(request.age) || "Adult players." },
      ],
      messages: [{ role: "user", content: userPrompt(request) }],
    });
    const events = stream[Symbol.asyncIterator]();
    // Text, or null at a clean end. A cut-off or declined answer throws.
    const nextText = async (): Promise<string | null> => {
      for (;;) {
        const { value: event, done } = await events.next();
        if (done) return null;
        if (event.type === "message_delta" && event.delta.stop_reason && event.delta.stop_reason !== "end_turn") throw new Error(`Stopped: ${event.delta.stop_reason}`);
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") return event.delta.text;
      }
    };
    const first = await nextText();
    if (first === null) throw new Error("No text");
    // Counted as soon as the AI starts writing, so a closed page counts too.
    await addOne([usage.person, usage.site]).catch((e: unknown) => console.error("[session-maker] count failed:", e));
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      async start(controller) {
        try {
          for (let text: string | null = first; text !== null; text = await nextText()) controller.enqueue(encoder.encode(text));
          controller.close();
        } catch (err) {
          console.error("[session-maker] stream error:", err);
          controller.error(err);
        }
      },
      cancel() { stream.abort(); },
    });
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[session-maker] error:", err);
    return NextResponse.json({ error: "We couldn't make your session. Please try again in a minute." }, { status: 502 });
  }
}
