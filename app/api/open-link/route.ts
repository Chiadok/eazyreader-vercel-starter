import { createDemoOpenLink } from "../../../lib/demo";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const url = typeof record.url === "string" ? record.url : undefined;
  const markdown = typeof record.markdown === "string" ? record.markdown : undefined;
  const title = typeof record.title === "string" ? record.title : undefined;

  try {
    const result = await createDemoOpenLink({ url, markdown, title });
    return Response.json(result);
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : "Could not build an EazyReader link.";
    const status = /provide|send either|at most/i.test(message) ? 400 : 502;
    return Response.json({ error: message }, { status });
  }
}
