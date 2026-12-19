import { afterEach, expect, it, vi } from "vitest";
import { boundedJson, BodyTooLarge } from "../src/server/bounded-json";
import { chat } from "../src/server/planner";
import { jsonBody } from "../src/server/security";
vi.mock("@/auth", () => ({ auth: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
});
const ask = () => chat([], "test", new AbortController().signal);
const choices = [{ message: { content: "result" } }];

it("accepts exactly the byte limit across a split Unicode character", async () => {
  const bytes = new TextEncoder().encode('"撮"');
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 2));
      controller.enqueue(bytes.slice(2));
      controller.close();
    },
  });
  await expect(boundedJson(new Response(stream), bytes.length)).resolves.toBe(
    "撮",
  );
  await expect(
    boundedJson(new Response(bytes), bytes.length - 1),
  ).rejects.toBeInstanceOf(BodyTooLarge);
});

it.each([{}, { "content-length": "1" }, { "content-length": "300000" }])(
  "stops oversized completions regardless of length header %j",
  async (headers) => {
    const cancel = vi.fn();
    const stream = new ReadableStream({
      start(c) {
        c.enqueue(new Uint8Array(262145));
      },
      cancel,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(stream, {
          headers: new Headers(Object.entries(headers)),
        }),
      ),
    );
    await expect(ask()).rejects.toBeInstanceOf(BodyTooLarge);
    expect(cancel).toHaveBeenCalledOnce();
  },
);

it("refuses redirects and accepts a completion without optional token counts", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ choices }));
  vi.stubGlobal("fetch", fetch);
  await expect(ask()).resolves.toEqual({
    content: "result",
    usage: { inputTokens: 0, outputTokens: 0 },
  });
  expect(fetch).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({ redirect: "error" }),
  );
});

it("never reflects private data or accepts malformed token counts", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response("private shot"))
      .mockResolvedValueOnce(
        Response.json({ choices, usage: { prompt_tokens: -2 } }),
      )
      .mockResolvedValueOnce(Response.json({ choices: [] })),
  );
  await expect(ask()).rejects.toThrow(/^Invalid JSON\.$/);
  await expect(ask()).rejects.toThrow(/^Invalid inference response\.$/);
  await expect(ask()).rejects.toThrow(/^Invalid inference response\.$/);
});

it("discards provider errors and preserves API status codes", async () => {
  const cancel = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response(new ReadableStream({ cancel }), { status: 503 }),
      ),
  );
  await expect(ask()).rejects.toThrow("HTTP 503");
  expect(cancel).toHaveBeenCalledOnce();
  const read = (body: string, type = "application/json") =>
    jsonBody(
      new Request("http://localhost", {
        method: "POST",
        headers: { "content-type": type },
        body,
      }),
    );
  await expect(read("bad")).rejects.toMatchObject({ status: 400 });
  await expect(read("x".repeat(2097153))).rejects.toMatchObject({
    status: 413,
  });
  await expect(read("{}", "text/plain")).rejects.toMatchObject({ status: 415 });
});
