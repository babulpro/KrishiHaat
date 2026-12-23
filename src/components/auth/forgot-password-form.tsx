"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { Button } from "@/components/ui/button";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authRequest } from "@/lib/api";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validators";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      await authRequest<{ status: boolean; message?: string }>(
        "/api/auth/request-password-reset",
        {
          method: "POST",
          body: {
            email: values.email,
            redirectTo: `${window.location.origin}/reset-password`,
          },
        },
      );
      setSentTo(values.email);
      toast.success("Check your inbox for the password reset link.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not request a password reset.";
      form.setError("root", { message });
      toast.error(message);
    }
  });

  return (
    <AuthPageShell
      title="Forgot password?"
      subtitle="Enter your account email and we will send you a secure link to reset your password."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className="inline-flex min-h-11 items-center font-bold text-forest hover:underline">
            Back to login
          </Link>
        </>
      }
    >
      {sentTo ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Check your email</p>
              <p className="mt-1 text-emerald-800">
                If an account exists for <span className="font-semibold">{sentTo}</span>,
                we sent a password reset link. The link expires in 30 minutes.
              </p>
            </div>
          </div>
          <p className="text-sm text-muted">
            Did not receive it? Check your spam folder, or try again with the
            same email.
          </p>
          <div className="grid gap-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setSentTo(null)}
            >
              <Mail className="h-4 w-4" />
              Use another email
            </Button>
            <Link href="/login" className="block">
              <Button type="button" className="w-full">
                Back to login
              </Button>
            </Link>
          </div>
        </div>
      ) : (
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
            <HelperText>
              We will only send a reset link to an email registered on KrishiHaat.
            </HelperText>
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
          >
            Send reset link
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
