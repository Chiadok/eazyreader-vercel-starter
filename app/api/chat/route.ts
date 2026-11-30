import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { buildChatTools, CHAT_MODEL, hasModelKey, SYSTEM_PROMPT } from "../../../lib/chat";

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasModelKey()) {
    return Response.json(
      {
        error:
          "This chat needs AI_GATEWAY_API_KEY. Add it in .env.local, or try the Markdown demo, which works with no model key.",
      },
      { status: 401 },
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: CHAT_MODEL,
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    tools: buildChatTools(),
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
