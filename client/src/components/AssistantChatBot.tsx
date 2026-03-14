import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { X, Send, Bot, Loader2, Mail } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────
interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AssistantChatBotProps {
  /** Whether the chat window is visible */
  open: boolean;
  /** Called when the user closes the chat */
  onClose: () => void;
}

// ── Quick-reply suggestions shown on first open ────────────────────────────
const QUICK_REPLIES = [
  "What books has Les written?",
  "How can I book Les to speak?",
  "Tell me about the Sonrise album",
  "What is SolarTrek?",
];

// ── Component ──────────────────────────────────────────────────────────────
export default function AssistantChatBot({ open, onClose }: AssistantChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const chatMutation = trpc.assistant.chat.useMutation({
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
      setIsTyping(false);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm having a little trouble right now. For immediate help, please email Les directly at [les@leslamotte.com](mailto:les@leslamotte.com).",
        },
      ]);
      setIsTyping(false);
    },
  });

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  // Greet on first open
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content:
            "Hi there! 👋 I'm Les's assistant. I can answer questions about his books, music, speaking, SolarTrek, and more. What would you like to know?",
        },
      ]);
    }
  }, [open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const newHistory = [...messages];
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setIsTyping(true);
    setShowQuickReplies(false);

    chatMutation.mutate({
      message: trimmed,
      history: newHistory.slice(-10), // keep last 10 for context
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickReply = (text: string) => {
    sendMessage(text);
  };

  // Simple markdown-like renderer for bold and links
  const renderContent = (text: string) => {
    // Convert [text](url) markdown links
    const parts = text.split(/(\[([^\]]+)\]\(([^)]+)\))/g);
    const result: React.ReactNode[] = [];
    let i = 0;
    while (i < parts.length) {
      const part = parts[i];
      if (part && part.startsWith("[") && parts[i + 2]) {
        const linkText = parts[i + 1];
        const linkUrl = parts[i + 2];
        result.push(
          <a
            key={i}
            href={linkUrl}
            className="underline hover:opacity-80 transition-opacity"
            style={{ color: "var(--color-gold)" }}
          >
            {linkText}
          </a>
        );
        i += 3;
      } else {
        if (part) {
          // Bold text
          const boldParts = part.split(/\*\*([^*]+)\*\*/g);
          boldParts.forEach((bp, bi) => {
            if (bi % 2 === 1) {
              result.push(<strong key={`${i}-${bi}`}>{bp}</strong>);
            } else if (bp) {
              result.push(<span key={`${i}-${bi}`}>{bp}</span>);
            }
          });
        }
        i++;
      }
    }
    return result;
  };

  if (!open) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[9999] flex flex-col"
      style={{ width: "min(380px, calc(100vw - 2rem))" }}
      role="dialog"
      aria-label="Les LaMotte Assistant"
    >
      {/* Chat window */}
      <div
        className="rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        style={{
          background: "oklch(0.09 0.005 60)",
          border: "1px solid oklch(0.82 0.1 75 / 0.25)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px oklch(0.82 0.1 75 / 0.1)",
          maxHeight: "min(520px, calc(100vh - 8rem))",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 shrink-0"
          style={{
            background: "linear-gradient(135deg, oklch(0.12 0.006 60) 0%, oklch(0.10 0.005 60) 100%)",
            borderBottom: "1px solid oklch(0.82 0.1 75 / 0.15)",
          }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: "oklch(0.82 0.1 75 / 0.15)",
              border: "1px solid oklch(0.82 0.1 75 / 0.35)",
            }}
          >
            <Bot size={18} style={{ color: "var(--color-gold)" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div
              className="font-display text-sm tracking-wide"
              style={{ color: "var(--color-foreground)" }}
            >
              Les's Assistant
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"
              />
              <span
                className="font-sans text-xs"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Online · Powered by AI
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Close assistant"
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          style={{ scrollbarWidth: "thin" }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    background: "oklch(0.82 0.1 75 / 0.12)",
                    border: "1px solid oklch(0.82 0.1 75 / 0.25)",
                  }}
                >
                  <Bot size={13} style={{ color: "var(--color-gold)" }} />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 font-sans text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "rounded-tr-sm"
                    : "rounded-tl-sm"
                }`}
                style={
                  msg.role === "user"
                    ? {
                        background: "oklch(0.82 0.1 75 / 0.18)",
                        border: "1px solid oklch(0.82 0.1 75 / 0.3)",
                        color: "var(--color-foreground)",
                      }
                    : {
                        background: "oklch(0.13 0.006 60)",
                        border: "1px solid oklch(0.82 0.1 75 / 0.08)",
                        color: "var(--color-foreground)",
                      }
                }
              >
                {renderContent(msg.content)}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-2 justify-start">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{
                  background: "oklch(0.82 0.1 75 / 0.12)",
                  border: "1px solid oklch(0.82 0.1 75 / 0.25)",
                }}
              >
                <Bot size={13} style={{ color: "var(--color-gold)" }} />
              </div>
              <div
                className="rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1"
                style={{
                  background: "oklch(0.13 0.006 60)",
                  border: "1px solid oklch(0.82 0.1 75 / 0.08)",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] opacity-60 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] opacity-60 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] opacity-60 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          {/* Quick replies */}
          {showQuickReplies && messages.length <= 1 && !isTyping && (
            <div className="pt-1 space-y-1.5">
              <p
                className="font-sans text-xs px-1"
                style={{ color: "var(--color-muted-foreground)" }}
              >
                Quick questions:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    onClick={() => handleQuickReply(qr)}
                    className="font-sans text-xs px-3 py-1.5 rounded-full transition-all"
                    style={{
                      background: "oklch(0.82 0.1 75 / 0.08)",
                      border: "1px solid oklch(0.82 0.1 75 / 0.2)",
                      color: "var(--color-gold-dim)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "oklch(0.82 0.1 75 / 0.16)";
                      (e.currentTarget as HTMLElement).style.color = "var(--color-gold)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "oklch(0.82 0.1 75 / 0.08)";
                      (e.currentTarget as HTMLElement).style.color = "var(--color-gold-dim)";
                    }}
                  >
                    {qr}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Email fallback footer */}
        <div
          className="px-4 py-2 flex items-center gap-2 shrink-0"
          style={{
            borderTop: "1px solid oklch(0.82 0.1 75 / 0.08)",
            background: "oklch(0.08 0.004 60)",
          }}
        >
          <Mail size={11} style={{ color: "var(--color-muted-foreground)" }} />
          <span className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
            Need more help?{" "}
            <a
              href="mailto:les@leslamotte.com"
              className="transition-colors hover:opacity-80"
              style={{ color: "var(--color-gold-dim)" }}
            >
              les@leslamotte.com
            </a>
          </span>
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-3 py-3 shrink-0"
          style={{
            borderTop: "1px solid oklch(0.82 0.1 75 / 0.12)",
            background: "oklch(0.10 0.005 60)",
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything…"
            maxLength={1000}
            disabled={isTyping}
            className="flex-1 bg-transparent font-sans text-sm outline-none placeholder:text-muted-foreground/50 disabled:opacity-50"
            style={{ color: "var(--color-foreground)" }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
            style={{
              background: "oklch(0.82 0.1 75 / 0.2)",
              border: "1px solid oklch(0.82 0.1 75 / 0.4)",
              color: "var(--color-gold)",
            }}
            aria-label="Send message"
          >
            {isTyping ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Send size={14} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
