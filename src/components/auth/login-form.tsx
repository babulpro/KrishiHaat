"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  AuthPageShell,
  GoogleIcon,
} from "@/components/auth/auth-page-shell";
import { PublicOnlyRoute } from "@/components/auth/public-only-route";
import { Button } from "@/components/ui/button";
import { FormError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useAuth } from "@/components/providers/auth-provider";
import { DASHBOARD_HOME } from "@/lib/constants";
import { ApiClientError } from "@/lib/api";
import { loginSchema, type LoginValues } from "@/lib/validators";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, googleLogin } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);

  const nextPath = safeNextPath(searchParams.get("next"));
  const googleErrorMessage =
    searchParams.get("error") === "google"
      ? "Google sign-in could not be completed. Please try again."
      : null;

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    form.clearErrors("root");

    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}.`);
      router.replace(nextPath ?? DASHBOARD_HOME[user.role]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not log in.";
      let mappedField = false;

      if (error instanceof ApiClientError && error.errors?.length) {
        for (const item of error.errors) {
          if (
            (item.path === "email" || item.path === "password") &&
            item.message
          ) {
            form.setError(item.path, { message: item.message });
            mappedField = true;
          }
        }
      }

      if (!mappedField) {
        form.setError("root", { message });
      }
      toast.error(message);
    }
  });

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await googleLogin(`${window.location.origin}${nextPath ?? "/"}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start Google sign-in.",
      );
      setGoogleLoading(false);
    }
  };

  return (
    <PublicOnlyRoute redirectTo={nextPath ?? undefined}>
      <AuthPageShell
        title="Welcome back"
        subtitle="Log in to pre-order fresh harvests or manage your farm batches."
        footer={
          <>
            New to KrishiHaat?{" "}
            <Link
              href={
                nextPath
                  ? `/register?next=${encodeURIComponent(nextPath)}`
                  : "/register"
              }
              className="inline-flex min-h-11 items-center font-bold text-forest hover:underline"
            >
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5" noValidate>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              error={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
            <FormError message={form.formState.errors.email?.message} />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <Label htmlFor="password" className="mb-0">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="inline-flex min-h-11 shrink-0 items-center text-xs font-semibold text-forest hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
            <FormError message={form.formState.errors.password?.message} />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
            disabled={googleLoading}
          >
            Log in
          </Button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold uppercase text-muted">
              or
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleLogin}
            loading={googleLoading}
            disabled={form.formState.isSubmitting}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          {googleErrorMessage || form.formState.errors.root?.message ? (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{googleErrorMessage ?? form.formState.errors.root?.message}</p>
            </div>
          ) : null}
        </form>
      </AuthPageShell>
    </PublicOnlyRoute>
  );
}
