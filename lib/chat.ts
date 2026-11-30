import { eazyreadTools, type EazyreadToolsOptions } from "@eazyreader/ai-sdk";

/** AI Gateway model id. The key is read from AI_GATEWAY_API_KEY. */
export const CHAT_MODEL = "openai/gpt-5-mini";

export const SYSTEM_PROMPT = `You are a helper in a demo app for EazyReader. EazyReader is a free Markdown reader. Free for Mac and PC.

When you write a long Markdown document, call viewMarkdown so it can be shown in a reading view. viewMarkdown does not create a shareable link.

When the person gives a public http(s) URL to a .md or .txt file, call makeOpenLink and include the open_link in your reply so they can open it in EazyReader.

Only call publishMarkdown when the person clearly asks to publish or share a stored, expiring link. Do not publish secrets or personal data. Only call registerAgent when they ask to register an agent. Never send an email address or other personal data to any tool.

For short replies, do not call the tools. When a tool returns an open_link, quote that link in your reply.`;

export function hasModelKey(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY);
}

export function buildChatTools(options?: EazyreadToolsOptions) {
  return eazyreadTools(options);
}
