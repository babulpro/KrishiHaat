"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  ExternalLink,
  LogIn,
  RotateCcw,
  Send,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useAiAssistant } from "@/hooks/use-ai-assistant";
import type {
  AiHistoryMessage,
  AiSuggestedBatch,
  Role,
  User,
} from "@/lib/types";
import { cn, formatDate, formatMoney, formatQuantity } from "@/lib/utils";

interface AssistantChatProps {
  variant?: "floating" | "page";
  onClose?: () => void;
  onBatchNavigate?: () => void;
  className?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedBatches?: AiSuggestedBatch[];
  totalOpenBatchesConsidered?: number;
  isGreeting?: boolean;
  isError?: boolean;
}

const PROMPTS_BY_ROLE: Record<Role | "guest", string[]> = {
  user: [
    "What's harvesting soon?",
    "Mango under ৳120/kg",
    "Fresh options in Rajshahi",
    "Anything under ৳100/kg?",
    "Show me fruit batches",
  ],
  operator: [
    "What's harvesting soon?",
    "Compare open mango batches",
    "Which crops have the most open batches?",
    "Fresh options in Rajshahi",
    "Anything under ৳100/kg?",
  ],
  admin: [
    "What's open on KrishiHaat right now?",
    "What's harvesting soon?",
    "Which crops have the most open batches?",
    "Show me fruit batches",
    "Anything under ৳100/kg?",
  ],
  guest: [
    "What's harvesting soon?",
    "Mango under ৳120/kg",
    "Fresh options in Rajshahi",
    "How does KrishiHaat work?",
  ],
};

let messageCounter = 0;

function createMessageId() {
  messageCounter += 1;
  return `ai-msg-${Date.now()}-${messageCounter}`;
}

function firstName(name?: string) {
  const trimmed = name?.trim();
  return trimmed ? trimmed.split(/\s+/)[0] : "";
}

function buildGreeting(user: User | null) {
  if (!user) {
    return "Hi there! I'm the KrishiHaat Harvest Assistant. Tell me what you're looking for — I'll check live open batches by crop, district, and budget.";
  }

  const name = firstName(user.name);
  const intro = name ? `Hi ${name}!` : "Hi there!";

  if (user.role === "operator") {
    return `${intro} I'm your Harvest Assistant. Ask me what's open across KrishiHaat, compare crops, or spot batches harvesting soon — I check live listings for you.`;
  }

  if (user.role === "admin") {
    return `${intro} I'm your Harvest Assistant. Ask for a live snapshot of open batches, upcoming harvests, or crop availability across KrishiHaat.`;
  }

  return `${intro} I'm your Harvest Assistant. Tell me what you're craving, your budget, or your district, and I'll check live open batches for you.`;
}

function createGreetingMessage(content: string): ChatMessage {
  return {
    id: `greeting-${messageCounter}`,
    role: "assistant",
    content,
    isGreeting: true,
  };
}

function buildHistory(messages: ChatMessage[]): AiHistoryMessage[] {
  return messages
    .filter(
      (message) =>
        !message.isGreeting &&
        !message.isError &&
        message.content.trim().length > 0,
    )
    .slice(-8)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 1000),
    }));
}

function getFriendlyErrorMessage(error: unknown) {
  const raw = error instanceof Error ? error.message.trim() : "";
  const lowered = raw.toLowerCase();

  if (
    !raw ||
    lowered.includes("failed to fetch") ||
    lowered.includes("networkerror") ||
    lowered.includes("network request failed") ||
    lowered.includes("load failed")
  ) {
    return "I couldn't reach the assistant just now. Please check your connection and try again.";
  }

  return raw;
}

const CHAT_STORAGE_PREFIX = "kh-ai-chat-v1:";

function chatStorageKey(identity: string) {
  return `${CHAT_STORAGE_PREFIX}${identity}`;
}

function isStoredMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<ChatMessage>;
  return (
    typeof candidate.id === "string" &&
    (candidate.role === "user" || candidate.role === "assistant") &&
    typeof candidate.content === "string"
  );
}

function sanitizeSuggestedBatches(value: unknown): AiSuggestedBatch[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const batches = value
    .filter(
      (item): item is AiSuggestedBatch =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string",
    )
    .slice(0, 3);

  return batches.length > 0 ? batches : undefined;
}

function loadStoredMessages(identity: string, greeting: string): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(chatStorageKey(identity));
    if (!raw) return [createGreetingMessage(greeting)];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [createGreetingMessage(greeting)];

    const restored = parsed.filter(isStoredMessage).slice(-30);
    if (restored.length === 0) return [createGreetingMessage(greeting)];

    if (restored.length === 1 && restored[0].isGreeting) {
      return [createGreetingMessage(greeting)];
    }

    return restored.map((message) => ({
      ...message,
      suggestedBatches: sanitizeSuggestedBatches(message.suggestedBatches),
    }));
  } catch {
    return [createGreetingMessage(greeting)];
  }
}

function AssistantAvatar() {
  return (
    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-forest">
      <Bot className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

function SuggestedBatchCard({
  batch,
  onNavigate,
}: {
  batch: AiSuggestedBatch;
  onNavigate?: () => void;
}) {
  const title = batch.title || batch.cropName || "Harvest batch";
  const location = [batch.cropName, batch.district, batch.farmName]
    .filter(Boolean)
    .join(" • ");

  return (
    <Link
      href={`/batches/${batch.id}`}
      onClick={onNavigate}
      className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface p-2.5 shadow-sm transition hover:border-forest/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-forest">
        <Sprout className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-bold text-foreground group-hover:text-forest sm:text-sm">
          {title}
        </span>
        <span className="block truncate text-[11px] text-muted">
          {location || "Open harvest batch"}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-forest">
          {batch.pricePerKg !== undefined ? (
            <span>{formatMoney(batch.pricePerKg)}/kg</span>
          ) : null}
          {batch.availableKg !== undefined ? (
            <span>{formatQuantity(batch.availableKg)} left</span>
          ) : null}
          {batch.harvestDate ? (
            <span className="font-medium text-muted">
              Harvest {formatDate(batch.harvestDate)}
            </span>
          ) : null}
        </span>
      </span>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-forest"
        aria-hidden="true"
      />
    </Link>
  );
}

export function AssistantChat({
  variant = "floating",
  onClose,
  onBatchNavigate,
  className,
}: AssistantChatProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { mutateAsync: askAssistant, isPending: pending } = useAiAssistant();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const inputId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hydratedRef = useRef(false);
  const activeIdentityRef = useRef<string | null>(null);
  const skipNextSaveRef = useRef(false);

  const identity = user?.email ?? "guest";
  const greeting = useMemo(() => buildGreeting(user), [user]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createGreetingMessage(buildGreeting(null)),
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (isLoading) return;

    if (!hydratedRef.current) {
      hydratedRef.current = true;
      activeIdentityRef.current = identity;
      skipNextSaveRef.current = true;
      setMessages(loadStoredMessages(identity, greeting));
      return;
    }

    if (activeIdentityRef.current !== identity) {
      activeIdentityRef.current = identity;
      skipNextSaveRef.current = true;
      setInput("");
      setMessages(loadStoredMessages(identity, greeting));
      return;
    }

    setMessages((previous) => {
      if (
        previous.length === 1 &&
        previous[0].isGreeting &&
        previous[0].content !== greeting
      ) {
        return [createGreetingMessage(greeting)];
      }
      return previous;
    });
  }, [greeting, identity, isLoading]);

  useEffect(() => {
    if (!hydratedRef.current || activeIdentityRef.current !== identity) return;

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    try {
      const persistable = messages
        .filter((message) => !message.isError)
        .slice(-30);
      sessionStorage.setItem(
        chatStorageKey(identity),
        JSON.stringify(persistable),
      );
    } catch {
      // Ignore storage failures (private mode, quota, etc.).
    }
  }, [messages, identity]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, pending, reduceMotion]);

  useEffect(() => {
    if (variant !== "floating") return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(min-width: 640px)").matches) {
      inputRef.current?.focus();
    }
  }, [variant]);

  useEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 112)}px`;
  }, [input]);

  const askedPrompts = useMemo(
    () =>
      new Set(
        messages
          .filter((message) => message.role === "user")
          .map((message) => message.content.trim().toLowerCase()),
      ),
    [messages],
  );

  const roleKey: Role | "guest" = user?.role ?? "guest";
  const allPrompts = PROMPTS_BY_ROLE[roleKey];
  const unusedPrompts = allPrompts.filter(
    (prompt) => !askedPrompts.has(prompt.toLowerCase()),
  );
  const chipLimit = variant === "page" ? 4 : 3;
  const promptChips = (unusedPrompts.length > 0 ? unusedPrompts : allPrompts).slice(
    0,
    chipLimit,
  );

  const sendMessage = async (raw: string) => {
    const message = raw.trim();
    if (!message || pending) return;

    if (!isAuthenticated || !user) {
      toast.info("Sign in to chat with the Harvest Assistant.");
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (message.length > 500) {
      toast.error("Question must be 500 characters or less.");
      return;
    }

    const history = buildHistory(messages);
    setInput("");
    setMessages((previous) => [
      ...previous,
      { id: createMessageId(), role: "user", content: message },
    ]);

    try {
      const data = await askAssistant({
        message,
        history: history.length > 0 ? history : undefined,
      });

      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId(),
          role: "assistant",
          content: data.reply,
          suggestedBatches: data.suggestedBatches ?? [],
          totalOpenBatchesConsidered: data.totalOpenBatchesConsidered,
        },
      ]);
    } catch (error) {
      const errorMessage = getFriendlyErrorMessage(error);
      toast.error(errorMessage);
      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId(),
          role: "assistant",
          content: errorMessage,
          isError: true,
        },
      ]);
    }
  };

  const resetChat = () => {
    setInput("");
    setMessages([createGreetingMessage(greeting)]);
  };

  const handlePromptClick = (prompt: string) => {
    if (!isAuthenticated) {
      toast.info("Sign in to chat with the Harvest Assistant.");
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    void sendMessage(prompt);
  };

  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden bg-surface",
        className,
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 bg-forest px-3.5 py-3 text-white sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Bot className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-emerald-300" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">Harvest Assistant</p>
            <p className="flex items-center gap-1 truncate text-[11px] text-white/75">
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              Live open batches • AI
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {messages.length > 1 && !pending ? (
            <button
              type="button"
              onClick={resetChat}
              aria-label="Start a new chat"
              title="New chat"
              className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          {variant === "floating" ? (
            <Link
              href="/ai"
              onClick={onClose}
              aria-label="Open full-page assistant"
              title="Open full page"
              className="hidden rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}

          {variant === "floating" && onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Harvest Assistant"
              className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label="Assistant conversation"
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-background/60 px-3 py-4 sm:px-4"
      >
        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-forest px-3.5 py-2.5 text-sm leading-6 text-white shadow-sm">
                {message.content}
              </div>
            </div>
          ) : (
            <div key={message.id} className="flex items-start gap-2">
              <AssistantAvatar />
              <div className="min-w-0 flex-1 space-y-2">
                <div
                  className={cn(
                    "inline-block max-w-full whitespace-pre-line break-words rounded-2xl rounded-tl-md border px-3.5 py-2.5 text-sm leading-6 shadow-sm",
                    message.isError
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-border bg-surface text-foreground",
                  )}
                >
                  {message.content}
                </div>

                {typeof message.totalOpenBatchesConsidered === "number" &&
                !message.isError ? (
                  <p className="text-[11px] text-muted">
                    Checked {message.totalOpenBatchesConsidered} open{" "}
                    {message.totalOpenBatchesConsidered === 1
                      ? "batch"
                      : "batches"}
                    .
                  </p>
                ) : null}

                {message.suggestedBatches &&
                message.suggestedBatches.length > 0 ? (
                  <div
                    className={cn(
                      "grid gap-2",
                      variant === "page" && "sm:grid-cols-2",
                    )}
                  >
                    {message.suggestedBatches.map((batch) => (
                      <SuggestedBatchCard
                        key={batch.id}
                        batch={batch}
                        onNavigate={onBatchNavigate}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ),
        )}

        {pending ? (
          <div className="flex items-start gap-2">
            <AssistantAvatar />
            <div className="rounded-2xl rounded-tl-md border border-border bg-surface px-3.5 py-3 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted">
                <span className="flex gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-leaf [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-leaf [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-leaf" />
                </span>
                Checking live batches…
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-border bg-surface px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
        {!pending && !isLoading ? (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {promptChips.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handlePromptClick(prompt)}
                className="rounded-full border border-border bg-background px-2.5 py-1.5 text-left text-[11px] font-semibold text-foreground/80 transition hover:border-forest/40 hover:bg-emerald-50 hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {prompt}
              </button>
            ))}
          </div>
        ) : null}

        {isLoading ? (
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-background p-3 text-xs font-medium text-muted">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            Loading your chat…
          </div>
        ) : isAuthenticated && user ? (
          <>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-end gap-2"
            >
              <label htmlFor={inputId} className="sr-only">
                Ask the Harvest Assistant
              </label>
              <textarea
                id={inputId}
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={500}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder="Ask about crops or budgets…"
                className="max-h-28 min-h-11 flex-1 resize-none overflow-y-auto rounded-xl border border-border bg-background px-3 py-2.5 text-sm leading-6 text-foreground placeholder:text-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-leaf/30"
              />
              <button
                type="submit"
                disabled={!input.trim() || pending}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-white transition hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {pending ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>
            <p className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-muted">
              <span>Enter to send • Shift+Enter for a new line</span>
              {input.length > 400 ? <span>{input.length}/500</span> : null}
            </p>
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-background p-3">
            <p className="text-sm font-bold text-foreground">
              Sign in to chat with the Harvest Assistant
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Free for buyers, operators, and admins. I&apos;ll use live open
              batches to answer.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition hover:bg-forest/90"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign in to continue
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
