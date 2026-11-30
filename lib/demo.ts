import { eazyreadTools, type EazyreadToolsOptions } from "@eazyreader/ai-sdk";

const EXEC_OPTS = { toolCallId: "demo", messages: [] as [], context: {} };

export type DemoOpenLinkInput = {
  url?: string;
  markdown?: string;
  title?: string;
};

export type DemoOpenLinkResult = {
  open_link: string;
  source: "makeOpenLink" | "publishMarkdown";
  url?: string;
  filename?: string;
  read_url?: string;
  raw_url?: string;
  expires_at?: string;
  title?: string;
  delete_token?: string;
  note?: string;
};

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object") {
    throw new Error("The EazyReader tool did not return an object.");
  }
  return value as Record<string, unknown>;
}

function requiredLink(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("https://eazyreader.ai/open?")) {
    throw new Error("The EazyReader tool did not return an Open in EazyReader link.");
  }
  return value;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export async function createDemoOpenLink(
  input: DemoOpenLinkInput,
  options?: EazyreadToolsOptions,
): Promise<DemoOpenLinkResult> {
  const url = input.url?.trim() ?? "";
  const markdown = input.markdown?.trim() ?? "";
  const title = (input.title?.trim() || "Untitled").slice(0, 120);

  if (url && markdown) {
    throw new Error("Send either a public URL or Markdown text, not both.");
  }

  const tools = eazyreadTools(options);

  if (url) {
    if (!/^https?:\/\//i.test(url) || url.length > 2048) {
      throw new Error("Provide a public http(s) URL to a .md or .txt file, up to 2048 characters.");
    }
    const raw = await tools.makeOpenLink.execute!({ url }, EXEC_OPTS);
    const output = asRecord(raw);
    return {
      open_link: requiredLink(output.open_link),
      source: "makeOpenLink",
      url: optionalString(output.url),
      filename: optionalString(output.filename),
      note: optionalString(output.note),
    };
  }

  if (markdown) {
    if (markdown.length > 204800) {
      throw new Error("Markdown can be at most 200 KB.");
    }
    const raw = await tools.publishMarkdown.execute!(
      { markdown, title, expires_in_days: 7 },
      EXEC_OPTS,
    );
    const output = asRecord(raw);
    return {
      open_link: requiredLink(output.open_link),
      source: "publishMarkdown",
      read_url: optionalString(output.read_url),
      raw_url: optionalString(output.raw_url),
      expires_at: optionalString(output.expires_at),
      title: optionalString(output.title),
      delete_token: optionalString(output.delete_token),
      note: optionalString(output.note),
    };
  }

  throw new Error("Provide a public .md or .txt URL, or Markdown text.");
}
