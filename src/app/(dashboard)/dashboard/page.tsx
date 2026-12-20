"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";

export default function DashboardIndexPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    router.replace(DASHBOARD_HOME[user.role]);
  }, [isLoading, user, router]);

  return <AuthLoading label="Opening your dashboard..." />;
}
