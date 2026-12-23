"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { Button } from "@/components/ui/button";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authRequest } from "@/lib/api";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validators";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const queryError = searchParams.get("error");
  const [done, setDone] = useState(false);
  const [tokenInvalid, setTokenInvalid] = useState(false);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (!token) return;
    form.clearErrors("root");
    try {
      await authRequest<{ status: boolean }>("/api/auth/reset-password", {
        method: "POST",
        body: {
          token,
          newPassword: values.newPassword,
        },
      });
      setDone(true);
      toast.success("Password updated. You can now log in.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not reset password.";
      if (/invalid|expired|token/i.test(message)) {
        setTokenInvalid(true);
      }
      form.setError("root", { message });
      toast.error(message);
    }
  });

  const linkIsInvalid = !token || Boolean(queryError) || tokenInvalid;

  return (
    <AuthPageShell
      title={done ? "Password updated" : "Set a new password"}
      subtitle={
        done
          ? "Your password has been changed successfully."
          : "Choose a strong new password for your KrishiHaat account."
      }
      footer={
        <>
          Back to{" "}
          <Link href="/login" className="inline-flex min-h-11 items-center font-bold text-forest hover:underline">
            Login
          </Link>
        </>
      }
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Your password was reset and existing sessions were signed out for
              security.
            </p>
          </div>
          <Link href="/login" className="block">
            <Button type="button" className="w-full">
              Go to login
            </Button>
          </Link>
        </div>
      ) : linkIsInvalid ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              This password reset link is invalid or has expired. Request a new
              one to continue.
            </p>
          </div>
          <Link href="/forgot-password" className="block">
            <Button type="button" className="w-full">
              Request a new reset link
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5" noValidate>
          <div>
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              autoFocus
              placeholder="At least 6 characters"
              error={Boolean(form.formState.errors.newPassword)}
              {...form.register("newPassword")}
            />
            <FormError message={form.formState.errors.newPassword?.message} />
            <HelperText>
              Use at least 6 characters with uppercase and lowercase letters.
            </HelperText>
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              error={Boolean(form.formState.errors.confirmPassword)}
              {...form.register("confirmPassword")}
            />
            <FormError message={form.formState.errors.confirmPassword?.message} />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
          >
            Reset password
          </Button>

          {form.formState.errors.root?.message ? (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{form.formState.errors.root.message}</p>
            </div>
          ) : null}
        </form>
      )}
    </AuthPageShell>
  );
}
