"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DISTRICTS } from "@/constants/districts";
import { useBatch } from "@/hooks/use-batch";
import { apiPatch } from "@/lib/api";

const schema = z.object({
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
}).refine((v) => v.minOrderKg <= v.totalKg, { path: ["minOrderKg"], message: "Minimum order cannot be greater than total kg" });

type FormInput = z.input<typeof schema>;
type Values = z.output<typeof schema>;

export default function EditBatchPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: batch, isLoading, isError } = useBatch(id);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormInput, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", image: "", harvestDate: "", deliveryWindow: "", district: "", address: "", totalKg: 0, pricePerKg: 0, minOrderKg: 1, deliveryCharge: 0 },
  });

  useEffect(() => {
    if (!batch) return;
    reset({
      title: batch.title ?? "",
      description: batch.description ?? "",
      image: batch.image ?? "",
      harvestDate: batch.harvestDate ? String(batch.harvestDate).slice(0, 10) : "",
      deliveryWindow: batch.deliveryWindow ?? "",
      district: batch.district ?? batch.location?.district ?? "",
      address: batch.location?.address ?? "",
      totalKg: batch.totalKg ?? 0,
      pricePerKg: batch.pricePerKg ?? 0,
      minOrderKg: batch.minOrderKg ?? 1,
      deliveryCharge: batch.deliveryCharge ?? 0,
    });
  }, [batch, reset]);

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiPatch(`/api/batches/${id}`, payload),
    onSuccess: () => {
      toast.success("Batch updated.");
      qc.invalidateQueries({ queryKey: ["batches"] });
      router.push("/dashboard/operator/batches");
    },
    onError: (e: Error) => toast.error(e.message || "Could not update batch"),
  });

  const onSubmit = handleSubmit(async (v) => {
    await saveMut.mutateAsync({
      title: v.title,
      ...(v.description ? { description: v.description } : { description: "" }),
      ...(v.image ? { image: v.image } : {}),
      pricePerKg: v.pricePerKg,
      minOrderKg: v.minOrderKg,
      totalKg: v.totalKg,
      harvestDate: v.harvestDate,
      ...(v.deliveryWindow ? { deliveryWindow: v.deliveryWindow } : { deliveryWindow: "" }),
      deliveryCharge: v.deliveryCharge,
      location: { district: v.district, address: v.address },
    });
  });

  if (isLoading) return <Skeleton className="h-[420px] w-full rounded-2xl" />;
  if (isError || !batch) return <EmptyState title="Batch not found" description="Could not load this batch." action={<Link href="/dashboard/operator/batches" className="text-sm font-bold text-forest hover:underline">Back</Link>} />;

  const isOpen = batch.status === "open";

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/operator/batches" className="text-sm font-semibold text-forest hover:underline">← Back to my batches</Link>
        <h1 className="mt-3 text-2xl font-bold text-foreground">Edit batch</h1>
        <p className="mt-1 text-sm text-muted">{batch.cropName} • Status: <span className="capitalize">{batch.status}</span></p>
      </div>

      {!isOpen ? (
        <EmptyState title="This batch cannot be edited" description="Only open batches can be edited (backend rule)." action={<Link href="/dashboard/operator/batches" className="text-sm font-bold text-forest hover:underline">Back to my batches</Link>} />
      ) : (
        <Card><CardContent className="p-6">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            <div className="sm:col-span-2"><Label htmlFor="title">Batch title</Label><Input id="title" error={!!errors.title} {...register("title")} /><FormError message={errors.title?.message} /></div>
            <div><Label htmlFor="harvestDate">Harvest date</Label><Input id="harvestDate" type="date" error={!!errors.harvestDate} {...register("harvestDate")} /><FormError message={errors.harvestDate?.message} /></div>
            <div><Label htmlFor="deliveryWindow">Delivery window (optional)</Label><Input id="deliveryWindow" {...register("deliveryWindow")} /><FormError message={errors.deliveryWindow?.message} /></div>
            <div><Label htmlFor="totalKg">Total quantity (kg)</Label><Input id="totalKg" type="number" min={1} step={1} error={!!errors.totalKg} {...register("totalKg")} /><FormError message={errors.totalKg?.message} /></div>
            <div><Label htmlFor="minOrderKg">Minimum order (kg)</Label><Input id="minOrderKg" type="number" min={1} step={1} error={!!errors.minOrderKg} {...register("minOrderKg")} /><FormError message={errors.minOrderKg?.message} /></div>
            <div><Label htmlFor="pricePerKg">Price per kg (BDT)</Label><Input id="pricePerKg" type="number" min={1} step="0.01" error={!!errors.pricePerKg} {...register("pricePerKg")} /><FormError message={errors.pricePerKg?.message} /></div>
            <div><Label htmlFor="deliveryCharge">Delivery charge (BDT)</Label><Input id="deliveryCharge" type="number" min={0} step="0.01" error={!!errors.deliveryCharge} {...register("deliveryCharge")} /><FormError message={errors.deliveryCharge?.message} /></div>
            <div><Label htmlFor="district">District</Label><Select id="district" error={!!errors.district} {...register("district")}><option value="">Select district</option>{DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}</Select><FormError message={errors.district?.message} /></div>
            <div><Label htmlFor="address">Farm address</Label><Input id="address" error={!!errors.address} {...register("address")} /><FormError message={errors.address?.message} /></div>
            <div className="sm:col-span-2"><Label htmlFor="image">Image URL (optional)</Label><Input id="image" error={!!errors.image} {...register("image")} /><FormError message={errors.image?.message} /></div>
            <div className="sm:col-span-2"><Label htmlFor="description">Description (optional)</Label><Textarea id="description" rows={4} {...register("description")} /><HelperText>Only open batches can be edited. Total kg cannot be less than already sold quantity.</HelperText><FormError message={errors.description?.message} /></div>
            <div className="sm:col-span-2 flex gap-3 pt-2"><Button type="submit" loading={isSubmitting || saveMut.isPending}>Save changes</Button><Link href="/dashboard/operator/batches"><Button type="button" variant="outline">Cancel</Button></Link></div>
          </form>
        </CardContent></Card>
      )}
    </div>
  );
}
