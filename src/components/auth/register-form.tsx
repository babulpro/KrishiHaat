"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { useAuth } from "@/components/providers/auth-provider";
import { DISTRICTS } from "@/constants/districts";
import { DASHBOARD_HOME, ROLE_LABELS } from "@/lib/constants";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { registerSchema, type RegisterValues } from "@/lib/validators";

const roles = ["user", "operator"] as const;

export function RegisterForm() {
  const { register: registerUser, googleLogin } = useAuth();
  const searchParams = useSearchParams();
  const googleErrorMessage =
    searchParams.get("error") === "google"
      ? "Google sign-up could not be completed. Please try again."
      : null;
  const [created, setCreated] = useState<User | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      district: "",
      address: "",
      role: "user",
      farmName: "",
    },
  });

  const [selectedRole, setSelectedRole] = useState<RegisterValues["role"]>(
    "user",
  );

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const user = await registerUser(values);
      setCreated(user);
      toast.success(`Welcome, ${user.name}! Your account is ready.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create account.",
      );
    }
  });

  const handleGoogleRegister = async () => {
    try {
      await googleLogin(window.location.origin);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start Google sign-in.",
      );
    }
  };

  return (
    <PublicOnlyRoute skipRedirect={Boolean(created)}>
      <AuthPageShell
        title={created ? "Account created" : "Create your account"}
        subtitle={
          created
            ? "You are signed in and the navbar now shows your account."
            : "Join as a buyer or verified farm operator to start trading direct."
        }
        footer={
          <>
            Already have an account?{" "}
            <Link href="/login" className="inline-flex min-h-11 items-center font-bold text-forest hover:underline">
              Log in
            </Link>
          </>
        }
      >
        {created ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-bold">Welcome, {created.name}!</p>
              <p className="mt-1 text-emerald-800">
                Your KrishiHaat account is ready. You can start right away or
                update your profile photo later.
              </p>
            </div>
            <div className="grid gap-2">
              <Link href={DASHBOARD_HOME[created.role]} className="block">
                <Button className="w-full">Go to dashboard</Button>
              </Link>
              <Link href="/ai" className="block">
                <Button type="button" variant="outline" className="w-full">
                  Try the AI Assistant
                </Button>
              </Link>
              <Link href="/dashboard/profile" className="block">
                <Button type="button" variant="ghost" className="w-full">
                  Update profile
                </Button>
              </Link>
            </div>
          </div>
        ) : (
        <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5" noValidate>
          <div>
            <Label>I want to</Label>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(role);
                    form.setValue("role", role, { shouldValidate: true });
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-sm font-semibold transition",
                    selectedRole === role
                      ? "border-forest bg-emerald-50 text-forest"
                      : "border-border bg-surface text-muted hover:bg-background",
                  )}
                >
                  {role === "user" ? "Buy Harvests" : "Sell Harvests"}
                  <span className="mt-1 block text-xs font-normal">
                    {ROLE_LABELS[role]}
                  </span>
                </button>
              ))}
            </div>
            <FormError message={form.formState.errors.role?.message} />
          </div>

          <div>
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Your full name"
              error={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
            <FormError message={form.formState.errors.name?.message} />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
            <FormError message={form.formState.errors.email?.message} />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              error={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
            <FormError message={form.formState.errors.password?.message} />
            <HelperText>
              Use at least 6 characters with uppercase and lowercase letters.
            </HelperText>
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              error={Boolean(form.formState.errors.phone)}
              {...form.register("phone")}
            />
            <FormError message={form.formState.errors.phone?.message} />
          </div>

          <div>
            <Label htmlFor="district">District</Label>
            <Select
              id="district"
              error={Boolean(form.formState.errors.district)}
              {...form.register("district")}
            >
              <option value="">Select your district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </Select>
            <FormError message={form.formState.errors.district?.message} />
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              autoComplete="street-address"
              placeholder="Village, road or city area"
              error={Boolean(form.formState.errors.address)}
              {...form.register("address")}
            />
            <FormError message={form.formState.errors.address?.message} />
          </div>

          {selectedRole === "operator" ? (
            <div>
              <Label htmlFor="farmName">Farm / group name</Label>
              <Input
                id="farmName"
                placeholder="Green Valley Farmers Group"
                error={Boolean(form.formState.errors.farmName)}
                {...form.register("farmName")}
              />
              <FormError message={form.formState.errors.farmName?.message} />
            </div>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
          >
            Create account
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
            onClick={handleGoogleRegister}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          {googleErrorMessage ? (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{googleErrorMessage}</p>
            </div>
          ) : null}
        </form>
        )}
      </AuthPageShell>
    </PublicOnlyRoute>
  );
}
