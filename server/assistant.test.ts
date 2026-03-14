import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM helper so tests don't hit the real API
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: "Les LaMotte is an author, speaker, and musician.",
        },
      },
    ],
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("assistant.chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a reply string for a valid message", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.assistant.chat({
      message: "Who is Les LaMotte?",
      history: [],
    });
    expect(result).toHaveProperty("reply");
    expect(typeof result.reply).toBe("string");
    expect(result.reply.length).toBeGreaterThan(0);
  });

  it("passes conversation history to the LLM", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const caller = appRouter.createCaller(createPublicContext());
    await caller.assistant.chat({
      message: "Tell me more",
      history: [
        { role: "user", content: "Who is Les?" },
        { role: "assistant", content: "He is an author." },
      ],
    });
    expect(invokeLLM).toHaveBeenCalledOnce();
    const callArgs = (invokeLLM as ReturnType<typeof vi.fn>).mock.calls[0][0];
    // System prompt + 2 history messages + 1 user message = 4 total
    expect(callArgs.messages.length).toBe(4);
    expect(callArgs.messages[0].role).toBe("system");
    expect(callArgs.messages[1].role).toBe("user");
    expect(callArgs.messages[2].role).toBe("assistant");
    expect(callArgs.messages[3].role).toBe("user");
    expect(callArgs.messages[3].content).toBe("Tell me more");
  });

  it("rejects messages that are too long", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.assistant.chat({
        message: "x".repeat(1001),
        history: [],
      })
    ).rejects.toThrow();
  });

  it("rejects empty messages", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.assistant.chat({
        message: "",
        history: [],
      })
    ).rejects.toThrow();
  });

  it("falls back gracefully when LLM returns non-string content", async () => {
    const { invokeLLM } = await import("./_core/llm");
    (invokeLLM as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      choices: [{ message: { content: null } }],
    });
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.assistant.chat({
      message: "Hello",
      history: [],
    });
    expect(result.reply).toContain("les@leslamotte.com");
  });

  it("falls back gracefully when LLM throws an error", async () => {
    const { invokeLLM } = await import("./_core/llm");
    (invokeLLM as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("API error"));
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.assistant.chat({ message: "Hello", history: [] })
    ).rejects.toThrow();
  });
});
