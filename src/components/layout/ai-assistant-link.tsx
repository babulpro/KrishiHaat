"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";

interface AiAssistantLinkProps {
  active?: boolean;
  className?: string;
  onClick?: () => void;
}

export function AiAssistantLink({
  active = false,
  className,
  onClick,
}: AiAssistantLinkProps) {
  const { user } = useAuth();

  return (
    <Link
      href="/ai"
      aria-current={active ? "page" : undefined}
      title={user ? undefined : "Sign in to use the AI Assistant"}
      onClick={onClick}
      className={className}
    >
      AI Assistant
    </Link>
  );
}
