export function mcpSseResponse(toolName: string, output: unknown): Response {
  const payload = {
    jsonrpc: "2.0",
    id: 1,
    result: {
      structuredContent: output,
      content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
    },
  };
  return new Response(`event: message\ndata: ${JSON.stringify(payload)}\n\n`, {
    status: 200,
    headers: { "Content-Type": "text/event-stream" },
  });
}

export function mockMcpFetch(expectedName: string, output: unknown) {
  return async (_input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    if (body.method !== "tools/call") {
      throw new Error(`Unexpected MCP method: ${body.method}`);
    }
    if (body.params.name !== expectedName) {
      throw new Error(`Unexpected MCP tool: ${body.params.name}`);
    }
    return mcpSseResponse(expectedName, output);
  };
}
