import { describe, expect, it, vi } from "vitest";
import { createDemoOpenLink } from "../lib/demo";
import { openLinkFromUnknown } from "../lib/open-links";
import { mockMcpFetch } from "./helpers";

const openLink = "https://eazyreader.ai/open?url=https%3A%2F%2Fexample.com%2Fplan.md";

describe("Markdown demo", () => {
  it("returns an Open in EazyReader link from a public URL via makeOpenLink", async () => {
    const fetchMock = vi.fn(
      mockMcpFetch("make_open_link", {
        open_link: openLink,
        url: "https://example.com/plan.md",
        filename: "plan.md",
        note: "Opens the document to read online.",
      }),
    );

    const result = await createDemoOpenLink(
      { url: "https://example.com/plan.md" },
      { fetch: fetchMock as unknown as typeof fetch },
    );

    expect(result.source).toBe("makeOpenLink");
    expect(result.open_link).toBe(openLink);
    expect(result.filename).toBe("plan.md");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns an Open in EazyReader link from pasted Markdown with publishMarkdown mocked", async () => {
    const publishedOpen =
      "https://eazyreader.ai/open?url=https%3A%2F%2Feazyreader.ai%2Fr%2Fdoc_test";
    const fetchMock = vi.fn(
      mockMcpFetch("publish_markdown", {
        id: "doc_test",
        title: "Notes",
        read_url: "https://eazyreader.ai/r/doc_test",
        raw_url: "https://eazyreader.ai/r/doc_test.md",
        open_link: publishedOpen,
        expires_at: "2026-12-07T00:00:00.000Z",
        bytes: 16,
        delete_token: "del_test",
        delete_instructions: "POST the delete_token to remove the document.",
        note: "Unlisted expiring link.",
      }),
    );

    const result = await createDemoOpenLink(
      { markdown: "# Notes\n\nHello", title: "Notes" },
      { fetch: fetchMock as unknown as typeof fetch },
    );

    expect(result.source).toBe("publishMarkdown");
    expect(result.open_link).toBe(publishedOpen);
    expect(result.read_url).toBe("https://eazyreader.ai/r/doc_test");
    expect(openLinkFromUnknown(result)).toBe(publishedOpen);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.params.name).toBe("publish_markdown");
  });

  it("rejects empty input without calling fetch", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("tests must not make live MCP calls");
    });
    await expect(
      createDemoOpenLink({}, { fetch: fetchMock as unknown as typeof fetch }),
    ).rejects.toThrow(/provide a public/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
