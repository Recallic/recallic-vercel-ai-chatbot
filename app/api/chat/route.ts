import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, wrapLanguageModel, type LanguageModel, type UIMessage } from "ai";
import { recallicMemory } from "recallic-ai-sdk";

// Recallic recalls what this user said before (no LLM), adds it to the prompt, then stores their new message.
let model: LanguageModel | undefined;
function memoryModel() {
  model ??= wrapLanguageModel({
    model: google(process.env.GEMINI_MODEL ?? "gemini-2.5-flash"),
    middleware: recallicMemory({
      apiKey: process.env.RECALLIC_SERVICE_KEY!,
      baseUrl: process.env.RECALLIC_URL ?? "http://localhost:8000",
    }),
  });
  return model;
}

export async function POST(req: Request) {
  const { messages, userId }: { messages: UIMessage[]; userId?: string } = await req.json();
  const result = streamText({
    model: memoryModel(),
    system: "You are a helpful assistant with a long-term memory of this user.",
    messages: await convertToModelMessages(messages),
    providerOptions: { recallic: { userId: userId || "demo-user" } },
  });
  return result.toUIMessageStreamResponse();
}
