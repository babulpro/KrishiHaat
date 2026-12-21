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

  if (user && user.role !== "user") return null;

  return (
    <Link
      href="/ai"
      aria-current={active ? "page" : undefined}
      title={user ? undefined : "Buyer account required"}
      onClick={onClick}
      className={className}
    >
      AI Assistant
    </Link>
  );
}
