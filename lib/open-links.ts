/** Pull an Open in EazyReader link out of a tool result, if one is present. */
export function openLinkFromUnknown(value: unknown): string | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }
  const link = (value as { open_link?: unknown }).open_link;
  if (typeof link === "string" && link.startsWith("https://eazyreader.ai/open?")) {
    return link;
  }
  return undefined;
}

export function isToolOutputPart(
  part: unknown,
): part is { type: string; state: "output-available"; output: unknown } {
  if (!part || typeof part !== "object") {
    return false;
  }
  const record = part as { type?: unknown; state?: unknown; output?: unknown };
  return (
    typeof record.type === "string" &&
    record.type.startsWith("tool-") &&
    record.state === "output-available"
  );
}
