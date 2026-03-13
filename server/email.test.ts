import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the resend module
vi.mock("resend", () => {
  return {
    Resend: vi.fn().mockImplementation(() => ({
      emails: {
        send: vi.fn().mockResolvedValue({ data: { id: "mock-email-id" }, error: null }),
      },
    })),
  };
});

// We need to reset module cache so the mock takes effect
const mockSend = vi.fn().mockResolvedValue({ data: { id: "mock-email-id" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: mockSend },
  })),
}));

describe("email helpers", () => {
  beforeEach(() => {
    mockSend.mockClear();
    mockSend.mockResolvedValue({ data: { id: "mock-email-id" }, error: null });
    // Ensure the env var is set for tests
    process.env.RESEND_API_KEY = "re_test_mock_key";
  });

  it("sendContactNotification sends to les@leslamotte.com with correct subject", async () => {
    const { sendContactNotification } = await import("./email");
    const result = await sendContactNotification({
      name: "John Doe",
      email: "john@example.com",
      subject: "Test Subject",
      message: "Hello Les, I wanted to reach out.",
    });

    expect(result).toBe(true);
    expect(mockSend).toHaveBeenCalledOnce();

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toBe("les@leslamotte.com");
    expect(callArgs.subject).toContain("Test Subject");
    expect(callArgs.subject).toContain("John Doe");
    expect(callArgs.replyTo).toBe("john@example.com");
    expect(callArgs.html).toContain("John Doe");
    expect(callArgs.html).toContain("Test Subject");
  });

  it("sendContactNotification returns false and logs warning when no API key", async () => {
    const originalKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { sendContactNotification } = await import("./email");

    const result = await sendContactNotification({
      name: "Jane",
      email: "jane@example.com",
      subject: "Hi",
      message: "Test message here.",
    });

    expect(result).toBe(false);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("RESEND_API_KEY not set"));

    process.env.RESEND_API_KEY = originalKey;
    warnSpy.mockRestore();
  });

  it("sendContactNotification returns false when Resend returns an error", async () => {
    mockSend.mockResolvedValueOnce({ data: null, error: { message: "Invalid API key" } });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { sendContactNotification } = await import("./email");
    const result = await sendContactNotification({
      name: "Bob",
      email: "bob@example.com",
      subject: "Error test",
      message: "This should fail gracefully.",
    });

    expect(result).toBe(false);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("sendSpeakingNotification sends to les@leslamotte.com with correct subject", async () => {
    const { sendSpeakingNotification } = await import("./email");
    const result = await sendSpeakingNotification({
      firstName: "Alice",
      lastName: "Smith",
      email: "alice@company.com",
      organization: "Acme Corp",
      eventType: "Corporate Conference",
      eventDate: "June 15, 2025",
      location: "Dallas, TX",
      audienceSize: "500",
      topic: "Imagineering Your Future",
      budget: "$5,000 – $10,000",
      message: "We would love to have Les speak at our annual event.",
    });

    expect(result).toBe(true);
    expect(mockSend).toHaveBeenCalledOnce();

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toBe("les@leslamotte.com");
    expect(callArgs.subject).toContain("[Speaking]");
    expect(callArgs.subject).toContain("Alice Smith");
    expect(callArgs.subject).toContain("Acme Corp");
    expect(callArgs.replyTo).toBe("alice@company.com");
    expect(callArgs.html).toContain("Alice Smith");
    expect(callArgs.html).toContain("Corporate Conference");
  });

  it("HTML output escapes user-supplied content to prevent XSS", async () => {
    const { sendContactNotification } = await import("./email");
    await sendContactNotification({
      name: "<script>alert('xss')</script>",
      email: "xss@example.com",
      subject: "XSS Test",
      message: "<img src=x onerror=alert(1)>",
    });

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.html).not.toContain("<script>");
    expect(callArgs.html).not.toContain("<img src=x");
    expect(callArgs.html).toContain("&lt;script&gt;");
  });
});
