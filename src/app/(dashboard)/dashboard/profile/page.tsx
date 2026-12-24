"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LayoutGrid, UserRound } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ChangePasswordCard } from "@/components/auth/change-password-card";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ImageUploadField } from "@/components/uploads/image-upload-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { DISTRICTS } from "@/constants/districts";
import { DASHBOARD_HOME, ROLE_LABELS } from "@/lib/constants";
import { useProfile, useUpdateProfile, type ProfileUpdate } from "@/hooks/use-profile";
import { formatDate } from "@/lib/utils";
import { profileSchema } from "@/lib/validators";

type ProfileInput = z.input<typeof profileSchema>;
type ProfileOutput = z.output<typeof profileSchema>;

function ProfileContent() {
  const { user, updateUser } = useAuth();
  const { data: profile, isLoading, isError } = useProfile();
  const updateMut = useUpdateProfile();

  const { register, handleSubmit, reset, control, setValue, formState: { errors, isSubmitting } } =
    useForm<ProfileInput, unknown, ProfileOutput>({
      resolver: zodResolver(profileSchema),
      defaultValues: {
        name: user?.name ?? "",
        image: user?.image ?? "",
        phone: user?.phone ?? "",
        district: user?.district ?? "",
        address: user?.address ?? "",
        farmName: user?.farmName ?? "",
      },
    });

  const [imageUploading, setImageUploading] = useState(false);
  const imageValue = useWatch({ control, name: "image", defaultValue: "" });

  useEffect(() => {
    if (!profile) return;
    reset({
      name: profile.name ?? "",
      image: profile.image ?? "",
      phone: profile.phone ?? "",
      district: profile.district ?? "",
      address: profile.address ?? "",
      farmName: profile.farmName ?? "",
    });
  }, [profile, reset]);

  const nav = [
    {
      href: DASHBOARD_HOME[user?.role ?? "user"],
      label: "Back to dashboard",
      icon: LayoutGrid,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ];

  const onSubmit = handleSubmit(async (values) => {
    const payload: ProfileUpdate = {
      name: values.name,
      ...(values.image ? { image: values.image } : {}),
      ...(values.phone ? { phone: values.phone } : {}),
      ...(values.district ? { district: values.district } : {}),
      ...(values.address ? { address: values.address } : {}),
      ...(values.farmName.trim() ? { farmName: values.farmName.trim() } : {}),
    };

    try {
      const updated = await updateMut.mutateAsync(payload);
      updateUser(updated);
      toast.success("Profile updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update profile");
    }
  });

  const displayUser = profile ?? user;

  return (
    <DashboardShell title="Profile" nav={nav}>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Your profile</h1>
          <p className="mt-1 text-sm text-muted">
            Update your contact details and delivery information.
          </p>
        </div>

        {displayUser ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5 lg:grid-cols-4">
            <div className="col-span-2 min-w-0 sm:col-span-2 lg:col-span-1">
              <p className="text-xs uppercase tracking-wide text-muted">Email</p>
              <p className="mt-1 break-all text-sm font-medium text-foreground">{displayUser.email}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted">Role</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {ROLE_LABELS[displayUser.role] ?? displayUser.role}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted">Verification</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {displayUser.role === "operator"
                  ? displayUser.isVerified
                    ? "Verified operator"
                    : "Pending verification"
                  : "—"}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted">Joined</p>
              <p className="mt-1 text-sm font-medium text-foreground">{formatDate(displayUser.createdAt)}</p>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        ) : isError || !profile ? (
          <EmptyState title="Could not load your profile" description="Please try again in a moment." />
        ) : (
          <Card>
            <CardContent className="p-4 sm:p-6">
              <form onSubmit={onSubmit} className="grid gap-4 sm:gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <ImageUploadField
                    id="profile-image"
                    label="Profile photo"
                    shape="avatar"
                    value={imageValue ?? ""}
                    onChange={(url) =>
                      setValue("image", url, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onUploadingChange={setImageUploading}
                    allowRemove={false}
                    helperText="Upload a new photo to replace your current avatar. JPG, PNG, WEBP or AVIF, up to 5 MB."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" {...register("name")} />
                  <FormError message={errors.name?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" {...register("phone")} />
                  <FormError message={errors.phone?.message} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Select id="district" {...register("district")}>
                    <option value="">Select district</option>
                    {DISTRICTS.map((district) => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </Select>
                  <FormError message={errors.district?.message} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" rows={2} {...register("address")} />
                  <FormError message={errors.address?.message} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="farmName">Farm / group name</Label>
                  <Input id="farmName" {...register("farmName")} placeholder="Only used by operators" />
                  <HelperText>Admins can verify operators after this information is saved.</HelperText>
                </div>

                <div className="md:col-span-2">
                  <Button type="submit" className="w-full sm:w-auto" loading={isSubmitting || updateMut.isPending} disabled={imageUploading}>
                    Save changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <ChangePasswordCard />
      </div>
    </DashboardShell>
  );
}

export default function ProfilePage() {
  return (
    <RoleGuard roles={["user", "operator", "admin"]}>
      <ProfileContent />
    </RoleGuard>
  );
}
