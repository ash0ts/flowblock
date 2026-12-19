// Content-Length can be missing or describe compressed bytes. Enforce the
// limit on the actual stream as well, before constructing a JSON value.
export class BodyTooLarge extends Error {}

export async function boundedJson(
  source: Request | Response,
  limit: number,
): Promise<unknown> {
  if (Number(source.headers.get("content-length")) > limit) {
    void source.body?.cancel().catch(() => {});
    throw new BodyTooLarge("JSON exceeds the byte limit.");
  }
  if (!source.body) return {};
  const reader = source.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(() => {});
        throw new BodyTooLarge("JSON exceeds the byte limit.");
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    // Native parser errors can quote a private scene or a provider response.
    throw new SyntaxError("Invalid JSON.");
  }
}
