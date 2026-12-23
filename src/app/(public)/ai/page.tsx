"use client";

import { Bot, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { RoleGuard } from "@/components/auth/role-guard";

const highlights = [
  { icon: Sparkles, label: "Uses live open batches" },
  { icon: MessageCircle, label: "Remembers the conversation" },
  { icon: ShieldCheck, label: "Available to all signed-in roles" },
];

function AssistantContent() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest/10 text-forest">
          <Bot className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
          Harvest Assistant
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted">
          Chat in plain language about crops, districts, budgets, or how
          KrishiHaat works. The assistant checks real open batches and suggests
          the closest matches.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted"
              >
                <Icon className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm sm:mt-8">
        <AssistantChat
          variant="page"
          className="h-[calc(100dvh-18rem)] min-h-[480px] max-h-[720px] sm:h-[640px]"
        />
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-muted">
        Tip: the same assistant is available from the floating button in the
        bottom-right corner of every page.
      </p>
    </div>
  );
}

export default function AiAssistantPage() {
  return (
    <RoleGuard roles={["user", "operator", "admin"]}>
      <AssistantContent />
    </RoleGuard>
  );
}
