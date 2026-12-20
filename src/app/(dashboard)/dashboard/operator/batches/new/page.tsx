"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DISTRICTS } from "@/constants/districts";
import { useCrops } from "@/hooks/use-crops";
import { apiPost } from "@/lib/api";

const schema = z.object({
  cropId: z.string().min(1, "Select a crop"),
  title: z.string().trim().min(5, "Title must be at least 5 characters"),
  description: z.string().trim().optional(),
  image: z.union([z.string().trim().url("Enter a valid image URL"), z.literal("")]).optional(),
  harvestDate: z.string().min(1, "Select a harvest date"),
  deliveryWindow: z.string().trim().optional(),
  district: z.string().min(1, "Select a district"),
  address: z.string().trim().min(3, "Farm address is required"),
  totalKg: z.coerce.number().int().positive("Total kg must be greater than 0"),
  pricePerKg: z.coerce.number().positive("Price per kg must be greater than 0"),
  minOrderKg: z.coerce.number().int().positive("Minimum order must be greater than 0"),
  deliveryCharge: z.coerce.number().min(0, "Delivery charge cannot be negative").default(0),
}).refine((v) => v.minOrderKg <= v.totalKg, {
  path: ["minOrderKg"],
  message: "Minimum order cannot be greater than total kg",
});

type FormInput = z.input<typeof schema>;
type Values = z.output<typeof schema>;

export default function NewBatchPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: cropsData, isLoading: cropsLoading } = useCrops();
  const crops = (cropsData?.crops ?? []).filter((c) => c.isActive);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { cropId: "", title: "", description: "", image: "", harvestDate: "", deliveryWindow: "", district: "", address: "", totalKg: 0, pricePerKg: 0, minOrderKg: 1, deliveryCharge: 0 },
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
    await createMut.mutateAsync({
      cropId: v.cropId,
      title: v.title,
      ...(v.description ? { description: v.description } : {}),
      ...(v.image ? { image: v.image } : {}),
      pricePerKg: v.pricePerKg,
      minOrderKg: v.minOrderKg,
      totalKg: v.totalKg,
      harvestDate: v.harvestDate,
      ...(v.deliveryWindow ? { deliveryWindow: v.deliveryWindow } : {}),
      ...(v.deliveryCharge ? { deliveryCharge: v.deliveryCharge } : {}),
      location: { district: v.district, address: v.address },
    });
  });

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/operator/batches" className="text-sm font-semibold text-forest hover:underline">← Back to my batches</Link>
        <h1 className="mt-3 text-2xl font-bold text-foreground">Create harvest batch</h1>
        <p className="mt-1 text-sm text-muted">Post a new batch for buyers to pre-order. (Operator account must be verified by admin.)</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            <div className="sm:col-span-2">
              <Label htmlFor="title">Batch title</Label>
              <Input id="title" error={!!errors.title} {...register("title")} placeholder="Premium Mango Harvest" />
              <FormError message={errors.title?.message} />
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
              <Label htmlFor="deliveryCharge">Delivery charge (BDT)</Label>
              <Input id="deliveryCharge" type="number" min={0} step="0.01" error={!!errors.deliveryCharge} {...register("deliveryCharge")} />
              <FormError message={errors.deliveryCharge?.message} />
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
              <Label htmlFor="deliveryWindow">Delivery window (optional)</Label>
              <Input id="deliveryWindow" error={!!errors.deliveryWindow} {...register("deliveryWindow")} placeholder="June 12-14" />
              <FormError message={errors.deliveryWindow?.message} />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="address">Farm address</Label>
              <Input id="address" error={!!errors.address} {...register("address")} placeholder="Village / area, upazila..." />
              <FormError message={errors.address?.message} />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="image">Image URL (optional)</Label>
              <Input id="image" error={!!errors.image} {...register("image")} placeholder="https://..." />
              <FormError message={errors.image?.message} />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea id="description" rows={4} error={!!errors.description} {...register("description")} placeholder="Describe the harvest, quality, and pickup/delivery notes..." />
              <HelperText>Tip: include quality, variety, and harvest timing.</HelperText>
              <FormError message={errors.description?.message} />
            </div>

            <div className="sm:col-span-2 flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting || createMut.isPending}>Create batch</Button>
              <Link href="/dashboard/operator/batches"><Button type="button" variant="outline">Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
