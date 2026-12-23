"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadField } from "@/components/uploads/image-upload-field";
import { PremiumUsageBanner } from "@/components/operator/premium-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { FormError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DISTRICTS } from "@/constants/districts";
import { useCrops } from "@/hooks/use-crops";
import { useSubscriptionStatus } from "@/hooks/use-subscription";
import { apiPost } from "@/lib/api";

const schema = z
  .object({
    cropId: z.string().min(1, "Select a crop"),
    title: z.string().trim().min(5, "Title must be at least 5 characters"),
    harvestDate: z.string().min(1, "Select a harvest date"),
    deliveryWindow: z.string().trim().min(1, "Delivery window is required"),
    district: z.string().min(1, "Select a district"),
    address: z.string().trim().min(3, "Farm address is required"),
    totalKg: z.coerce.number().int().positive("Total kg must be greater than 0"),
    pricePerKg: z.coerce.number().positive("Price per kg must be greater than 0"),
    minOrderKg: z.coerce.number().int().positive("Minimum order must be greater than 0"),
  })
  .refine((v) => v.minOrderKg <= v.totalKg, {
    path: ["minOrderKg"],
    message: "Minimum order cannot be greater than total kg",
  });

type FormInput = z.input<typeof schema>;
type Values = z.output<typeof schema>;

export default function NewBatchPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: cropsData, isLoading: cropsLoading } = useCrops();
  const { data: subscription, isLoading: subscriptionLoading } = useSubscriptionStatus();
  const crops = (cropsData?.crops ?? []).filter((c) => c.isActive);
  const freeLimitReached = Boolean(
    subscription &&
      !subscription.isPremium &&
      (subscription.activeBatchRemaining ?? 1) <= 0,
  );
  const [imageUrl, setImageUrl] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { cropId: "", title: "", harvestDate: "", deliveryWindow: "", district: "", address: "", totalKg: 0, pricePerKg: 0, minOrderKg: 1 },
  });

  const createMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiPost("/api/batches", payload),
    onSuccess: () => {
      toast.success("Batch created.");
      qc.invalidateQueries({ queryKey: ["batches"] });
      router.push("/dashboard/operator/batches");
    },
    onError: (e: Error) => toast.error(e.message || "Could not create batch"),
  });

  const onSubmit = handleSubmit(async (v) => {
    try {
      await createMut.mutateAsync({
        cropId: v.cropId,
        title: v.title,
        ...(imageUrl ? { image: imageUrl } : {}),
        pricePerKg: v.pricePerKg,
        minOrderKg: v.minOrderKg,
        totalKg: v.totalKg,
        harvestDate: v.harvestDate,
        deliveryWindow: v.deliveryWindow,
        location: { district: v.district, address: v.address },
      });
    } catch {
      // Error toast is handled by the mutation's onError.
    }
  });

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/operator/batches" className="inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">← Back to my batches</Link>
        <h1 className="mt-3 text-xl font-bold text-foreground sm:text-2xl">Create harvest batch</h1>
        <p className="mt-1 text-sm text-muted">Post a new batch for buyers to pre-order. (Operator account must be verified by admin.)</p>
      </div>

      <PremiumUsageBanner />

      {subscriptionLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : freeLimitReached ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-5 sm:p-6">
            <p className="font-bold text-foreground">You&apos;ve reached the Free plan limit</p>
            <p className="text-sm text-muted">
              Free operators can have up to {subscription?.freeActiveBatchLimit ?? 3} active
              batches at a time. Mark an existing batch delivered or cancelled, or upgrade to
              Premium for unlimited active batches.
            </p>
            <Link href="/dashboard/operator/premium" className="block w-full sm:w-auto">
              <Button className="w-full sm:w-auto">Upgrade to Premium</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
      <Card>
        <CardContent className="p-4 sm:p-6">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            <div className="sm:col-span-2">
              <Label htmlFor="title">Batch title</Label>
              <Input id="title" error={!!errors.title} {...register("title")} placeholder="Premium Mango Harvest" />
              <FormError message={errors.title?.message} />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id="batch-image"
                label="Batch image"
                value={imageUrl}
                onChange={setImageUrl}
                onUploadingChange={setImageUploading}
              />
            </div>

            <div>
              <Label htmlFor="cropId">Crop</Label>
              <Select id="cropId" error={!!errors.cropId} {...register("cropId")} disabled={cropsLoading}>
                <option value="">{cropsLoading ? "Loading crops..." : "Select a crop"}</option>
                {crops.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.category})</option>)}
              </Select>
              <FormError message={errors.cropId?.message} />
            </div>

            <div>
              <Label htmlFor="harvestDate">Harvest date</Label>
              <Input id="harvestDate" type="date" error={!!errors.harvestDate} {...register("harvestDate")} />
              <FormError message={errors.harvestDate?.message} />
            </div>

            <div>
              <Label htmlFor="totalKg">Total quantity (kg)</Label>
              <Input id="totalKg" type="number" min={1} step={1} error={!!errors.totalKg} {...register("totalKg")} />
              <FormError message={errors.totalKg?.message} />
            </div>

            <div>
              <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
              <Input id="minOrderKg" type="number" min={1} step={1} error={!!errors.minOrderKg} {...register("minOrderKg")} />
              <FormError message={errors.minOrderKg?.message} />
            </div>

            <div>
              <Label htmlFor="pricePerKg">Price per kg (BDT)</Label>
              <Input id="pricePerKg" type="number" min={1} step="0.01" error={!!errors.pricePerKg} {...register("pricePerKg")} />
              <FormError message={errors.pricePerKg?.message} />
            </div>

            <div>
              <Label htmlFor="district">District</Label>
              <Select id="district" error={!!errors.district} {...register("district")}>
                <option value="">Select district</option>
                {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
              <FormError message={errors.district?.message} />
            </div>

            <div>
              <Label htmlFor="deliveryWindow">Delivery window</Label>
              <Input id="deliveryWindow" error={!!errors.deliveryWindow} {...register("deliveryWindow")} placeholder="June 12-14" />
              <FormError message={errors.deliveryWindow?.message} />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="address">Farm address</Label>
              <Input id="address" error={!!errors.address} {...register("address")} placeholder="Village / area, upazila..." />
              <FormError message={errors.address?.message} />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:col-span-2 sm:flex-row sm:gap-3">
              <Link href="/dashboard/operator/batches" className="block sm:inline-block">
                <Button type="button" variant="outline" className="w-full sm:w-auto">Cancel</Button>
              </Link>
              <Button type="submit" className="w-full sm:w-auto" loading={isSubmitting || createMut.isPending} disabled={imageUploading}>Create batch</Button>
            </div>
          </form>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
