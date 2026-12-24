"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { changePassword } from "@/lib/auth";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validators";

function describeError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : "Could not update password. Please try again.";

  if (/invalid password|incorrect password|wrong password/i.test(message)) {
    return "Current password is incorrect.";
  }
  if (/credential account|no password|password.*not.*found/i.test(message)) {
    return "This account doesn't have a password yet. Use Forgot password on the login page to set one.";
  }
  if (/too short|at least 6/i.test(message)) {
    return "New password must be at least 6 characters.";
  }
  if (/too long/i.test(message)) {
    return "New password is too long. Please choose a shorter password.";
  }
  if (/unauthorized|log in again|session has expired/i.test(message)) {
    return "Please log in again to change your password.";
  }
  return message;
}

export function ChangePasswordCard() {
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    setDoneMessage(null);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      form.reset();
      setDoneMessage(
        "Your password has been updated. You’re still signed in here; other devices will need to log in again.",
      );
      toast.success("Password updated.");
    } catch (error) {
      const message = describeError(error);

      if (/current password/i.test(message)) {
        form.setError("currentPassword", { message });
      } else if (/new password|too short|too long/i.test(message)) {
        form.setError("newPassword", { message });
      } else {
        form.setError("root", { message });
      }
      toast.error(message);
    }
  });

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-forest">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground sm:text-lg">
              Change password
            </h2>
            <p className="mt-1 text-sm text-muted">
              Choose a new password for your account. You’ll stay signed in
              here, and other devices will need to log in again.
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="mt-5 grid gap-4 sm:gap-5 md:grid-cols-2"
          noValidate
        >
          <div className="md:col-span-2">
            <Label htmlFor="currentPassword">Current password</Label>
            <PasswordInput
              id="currentPassword"
              autoComplete="current-password"
              placeholder="Enter your current password"
              error={Boolean(form.formState.errors.currentPassword)}
              {...form.register("currentPassword")}
            />
            <FormError message={form.formState.errors.currentPassword?.message} />
          </div>

          <div>
            <Label htmlFor="newPassword">New password</Label>
            <PasswordInput
              id="newPassword"
              autoComplete="new-password"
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
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              error={Boolean(form.formState.errors.confirmPassword)}
              {...form.register("confirmPassword")}
            />
            <FormError message={form.formState.errors.confirmPassword?.message} />
          </div>

          {form.formState.errors.root?.message ? (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 md:col-span-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{form.formState.errors.root.message}</p>
            </div>
          ) : null}

          {doneMessage ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 md:col-span-2">
              {doneMessage}
            </div>
          ) : null}

          <div className="md:col-span-2">
            <Button
              type="submit"
              className="w-full sm:w-auto"
              loading={form.formState.isSubmitting}
            >
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
