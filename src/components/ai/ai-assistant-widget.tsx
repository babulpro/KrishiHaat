"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bot, Sparkles, X } from "lucide-react";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { useAuth } from "@/components/providers/auth-provider";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const HIDDEN_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/ai",
];
const TEASER_STORAGE_KEY = "kh-ai-teaser-dismissed";

function getTeaserText(user: User | null) {
  if (!user) {
    return "Looking for fresh harvests? Ask me — sign in to chat.";
  }

  const firstName = user.name?.trim().split(/\s+/)[0];
  const hi = firstName ? `Hi ${firstName}` : "Hi";

  if (user.role === "operator") {
    return `${hi} — want a quick look at what's open across KrishiHaat?`;
  }

  if (user.role === "admin") {
    return `${hi} — ask for a live snapshot of open batches.`;
  }

  return `${hi} — looking for something fresh? I'll check live open batches.`;
}

export function AiAssistantWidget() {
  const pathname = usePathname() || "/";
  const { user, isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [teaserVisible, setTeaserVisible] = useState(false);
  const teaserScheduled = useRef(false);

  const hidden = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  useEffect(() => {
    if (hidden || teaserScheduled.current) return;

    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TEASER_STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }

    if (dismissed) {
      teaserScheduled.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      teaserScheduled.current = true;
      setTeaserVisible(true);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [hidden]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const dismissTeaser = () => {
    setTeaserVisible(false);
    teaserScheduled.current = true;
    try {
      sessionStorage.setItem(TEASER_STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures (private mode, etc.).
    }
  };

  const openChat = () => {
    dismissTeaser();
    setOpen(true);
  };

  if (hidden) return null;

  const teaserText = getTeaserText(user);

  return (
    <div
      className="pointer-events-none fixed bottom-0 right-0 z-40 p-4 sm:p-6"
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="pointer-events-auto flex flex-col items-end gap-3">
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div
              key="panel"
              id="ai-assistant-panel"
              role="dialog"
              aria-label="Harvest Assistant"
              initial={
                reduceMotion ? false : { opacity: 0, y: 16, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-[390px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
            >
              <AssistantChat
                variant="floating"
                onClose={() => setOpen(false)}
                onBatchNavigate={() => setOpen(false)}
                className="h-[min(620px,calc(100dvh-7.5rem))]"
              />
            </motion.div>
          ) : teaserVisible ? (
            <motion.div
              key="teaser"
              initial={
                reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-[272px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-3.5 pr-9 shadow-xl"
            >
              <button
                type="button"
                onClick={openChat}
                className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Harvest Assistant
                </span>
                <span className="mt-1.5 block text-sm font-medium leading-5 text-foreground">
                  {teaserText}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest">
                  Ask now
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
              <button
                type="button"
                onClick={dismissTeaser}
                aria-label="Dismiss assistant hint"
                className="absolute right-2 top-2 rounded-lg p-1.5 text-muted transition hover:bg-background hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="relative">
          {!open && !reduceMotion ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-leaf/40 [animation-duration:2.6s]"
            />
          ) : null}

          <button
            type="button"
            onClick={() => {
              if (open) {
                setOpen(false);
              } else {
                openChat();
              }
            }}
            aria-label={
              open ? "Close Harvest Assistant" : "Open Harvest Assistant"
            }
            aria-expanded={open}
            aria-controls="ai-assistant-panel"
            title="Ask the Harvest Assistant"
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-forest text-white shadow-[0_12px_30px_rgba(20,83,45,0.35)] ring-4 ring-surface transition hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.span
                  key="close"
                  initial={reduceMotion ? false : { rotate: -45, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { rotate: 45, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-center"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="bot"
                  initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="relative flex items-center justify-center"
                >
                  <Bot className="h-6 w-6" aria-hidden="true" />
                  <Sparkles
                    className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 text-amber-300"
                    aria-hidden="true"
                  />
                </motion.span>
              )}
            </AnimatePresence>

            {teaserVisible && !open ? (
              <span className="absolute -left-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-harvest text-[10px] font-bold text-[#2b1a00]">
                1
              </span>
            ) : (
              <span
                className={cn(
                  "absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-surface",
                  isAuthenticated ? "bg-emerald-400" : "bg-amber-400",
                )}
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
