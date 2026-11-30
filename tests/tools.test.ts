import { describe, expect, it } from "vitest";
import { POST } from "../app/api/chat/route";
import { buildChatTools, CHAT_MODEL, SYSTEM_PROMPT } from "../lib/chat";

describe("chat route tools", () => {
  it("builds the five EazyReader tools", () => {
    const tools = buildChatTools({
      fetch: async () => {
        throw new Error("tests must not make live MCP calls");
      },
    });
    expect(Object.keys(tools).sort()).toEqual(
      ["getInstallInfo", "makeOpenLink", "publishMarkdown", "registerAgent", "viewMarkdown"].sort(),
    );
    for (const tool of Object.values(tools)) {
      expect(typeof tool.execute).toBe("function");
      expect(tool.inputSchema).toBeTruthy();
    }
  });

  it("exports a POST handler that uses those tools and the Gateway model", () => {
    expect(typeof POST).toBe("function");
    expect(CHAT_MODEL).toBe("openai/gpt-5-mini");
    expect(SYSTEM_PROMPT).toContain("EazyReader");
    expect(SYSTEM_PROMPT.toLowerCase()).toContain("free for mac and pc");
    expect(SYSTEM_PROMPT).not.toContain("\u2014");
    expect(SYSTEM_PROMPT).not.toContain("\u2013");
  });

  it("does not call MCP when the tools are only constructed", () => {
    let called = false;
    buildChatTools({
      fetch: async () => {
        called = true;
        throw new Error("tests must not make live MCP calls");
      },
    });
    expect(called).toBe(false);
  });
});
